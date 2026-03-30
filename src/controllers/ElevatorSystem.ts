/**
 * ElevatorSystem - Manages multiple elevators
 * Pattern: Facade Pattern - provides unified interface for complex elevator system
 * Pattern: Singleton Pattern - typically one system per building
 * Principle: Single Responsibility - coordinates elevators, doesn't manage individual state
 * Principle: Dependency Inversion - depends on abstractions
 */

import { ElevatorController } from "./ElevatorController";
import { Request } from "../models/Request";
import type { IRequest, IRequestScheduler, Direction } from "../types/index";
import { ScanScheduler } from "../schedulers/ScanScheduler";

/**
 * Configuration for the elevator system
 */
export interface ElevatorSystemConfig {
	elevatorCount: number;
	floorCount: number;
	scheduler?: IRequestScheduler;
}

export class ElevatorSystem {
	private readonly elevators: ElevatorController[];
	private readonly floorCount: number;
	private readonly scheduler: IRequestScheduler;
	private static instance: ElevatorSystem | null = null;

	/**
	 * Create or get singleton instance
	 * Pattern: Singleton Pattern - ensures only one system per application
	 */
	static getInstance(config?: ElevatorSystemConfig): ElevatorSystem {
		if (!ElevatorSystem.instance && config) {
			ElevatorSystem.instance = new ElevatorSystem(config);
		}
		return ElevatorSystem.instance!;
	}

	/**
	 * Initialize the elevator system
	 * @param config - System configuration
	 */
	private constructor(config: ElevatorSystemConfig) {
		this.floorCount = config.floorCount;
		this.scheduler = config.scheduler || new ScanScheduler();

		// Principle: DRY - factory-like initialization
		this.elevators = this.initializeElevators(config.elevatorCount);

		console.log(
			`🏢 Elevator System initialized: ` +
				`${config.elevatorCount} elevator(s), ${config.floorCount} floor(s)`,
		);
	}

	/**
	 * Initialize elevator controllers
	 * Principle: DRY - single place for elevator creation
	 */
	private initializeElevators(count: number): ElevatorController[] {
		const controllers: ElevatorController[] = [];
		for (let i = 0; i < count; i++) {
			const controller = new ElevatorController(
				`Elevator-${i + 1}`,
				this.scheduler,
				0, // Start at floor 0
			);
			controllers.push(controller);
		}
		return controllers;
	}

	// ============ Getters ============

	getFloorCount(): number {
		return this.floorCount;
	}

	getElevatorCount(): number {
		return this.elevators.length;
	}

	getElevators(): ElevatorController[] {
		return [...this.elevators]; // Return copy
	}

	// ============ Request Management ============

	/**
	 * Call an elevator from a floor with direction preference
	 * This is for outside calls (at a specific floor)
	 * Principle: Single Responsibility - only routes the request
	 */
	callElevator(floor: number, direction: Direction): void {
		// Validate floor number
		if (floor < 0 || floor >= this.floorCount) {
			console.warn(
				`❌ Invalid floor: ${floor}. Valid range: 0-${this.floorCount - 1}`,
			);
			return;
		}

		// Create an outside call request
		// For outside calls, destination is based on direction
		// This is a simplified model - in real systems, destination would be selected later
		const targetFloor = direction === "UP" ? this.floorCount - 1 : 0;
		const request = new Request(floor, targetFloor, false);

		console.log(
			`📞 Elevator called at floor ${floor} (direction: ${direction})`,
		);
		this.assignRequestToElevator(request);
	}

	/**
	 * Request elevator to go to a specific destination floor
	 * This is for inside calls (inside the cabin)
	 * Principle: Single Responsibility - creates and routes request
	 */
	requestFloor(floor: number): void {
		// Validate floor number
		if (floor < 0 || floor >= this.floorCount) {
			console.warn(
				`❌ Invalid floor: ${floor}. Valid range: 0-${this.floorCount - 1}`,
			);
			return;
		}

		// For internal requests, assume coming from ground floor
		// In a real system, this would track passenger's current floor
		const currentFloor = 0;
		const request = new Request(currentFloor, floor, true);

		console.log(`🔘 Request for floor ${floor} registered`);
		this.assignRequestToElevator(request);
	}

	/**
	 * Assign a request to the best available elevator
	 * Uses a simple heuristic: closest elevator with fewest requests
	 * Principle: KISS - simple assignment logic, not over-engineered
	 */
	private assignRequestToElevator(request: IRequest): void {
		// Validate that we have elevators
		if (this.elevators.length === 0) {
			console.warn("❌ No elevators available to process request");
			return;
		}

		// Simple heuristic: pick the elevator with fewest requests
		let bestElevator = this.elevators[0]!;
		let minRequests = bestElevator.getRequestCount();

		for (let i = 1; i < this.elevators.length; i++) {
			const controller = this.elevators[i]!;
			const requestCount = controller.getRequestCount();
			if (requestCount < minRequests) {
				bestElevator = controller;
				minRequests = requestCount;
			}
		}

		bestElevator.addRequest(request);
	}

	/**
	 * Get status of all elevators
	 * Useful for visualization and debugging
	 */
	getSystemStatus(): string {
		let status = "\n📊 SYSTEM STATUS:\n";
		status += "=".repeat(50) + "\n";

		this.elevators.forEach((elevator) => {
			const e = elevator.getElevator();
			status +=
				`${e.getId()}: Floor ${e.getCurrentFloor()}, ` +
				`State: ${e.getState()}, ` +
				`Direction: ${e.getDirection()}, ` +
				`Pending: ${elevator.getRequestCount()}\n`;
		});

		status += "=".repeat(50) + "\n";
		return status;
	}

	/**
	 * Start all elevators
	 */
	async startAll(): Promise<void> {
		console.log("✅ Starting all elevators...");
		await Promise.all(this.elevators.map((e) => e.start()));
	}

	/**
	 * Stop all elevators
	 */
	stopAll(): void {
		console.log("⛔ Stopping all elevators...");
		this.elevators.forEach((e) => e.stop());
	}

	/**
	 * Reset the system
	 */
	reset(): void {
		ElevatorSystem.instance = null;
	}
}
