/**
 * ElevatorController - Manages a single elevator and its request queue
 * Pattern: State Machine - processes requests one by one
 * Principle: Single Responsibility - manages one elevator's lifecycle
 * Principle: Dependency Inversion - depends on IRequestScheduler interface
 */

import type {
	IRequest,
	IRequestScheduler,
	Direction,
	ElevatorState,
} from "../types/index";
import { Elevator } from "../models/Elevator";

export class ElevatorController {
	private readonly elevator: Elevator;
	private readonly scheduler: IRequestScheduler;
	private requests: IRequest[] = [];
	private isRunning: boolean = false;

	constructor(
		elevatorId: string,
		scheduler: IRequestScheduler,
		startFloor: number = 0,
	) {
		this.elevator = new Elevator(elevatorId, startFloor);
		this.scheduler = scheduler;
	}

	// ============ Getters ============

	getElevator(): Elevator {
		return this.elevator;
	}

	getPendingRequests(): IRequest[] {
		return [...this.requests]; // Return copy to prevent external mutation
	}

	getRequestCount(): number {
		return this.requests.length;
	}

	// ============ Request Management ============

	/**
	 * Add a request to the queue
	 * Principle: Single Responsibility - only adds, doesn't process
	 */
	addRequest(request: IRequest): void {
		this.requests.push(request);
	}

	/**
	 * Add multiple requests
	 * Principle: DRY - reuse addRequest method
	 */
	addRequests(requests: IRequest[]): void {
		requests.forEach((request) => this.addRequest(request));
	}

	/**
	 * Remove a request that has been processed
	 */
	private removeRequest(request: IRequest): void {
		this.requests = this.requests.filter((r) => r !== request);
	}

	// ============ Movement Control ============

	/**
	 * Start the elevator service loop
	 * This is the main event loop for the elevator
	 */
	async start(): Promise<void> {
		if (this.isRunning) {
			return; // Already running
		}

		this.isRunning = true;
		console.log(`[${this.elevator.getId()}] Starting elevator service`);

		while (this.isRunning) {
			if (this.requests.length === 0) {
				// No requests, idle
				if (this.elevator.getState() !== "IDLE") {
					await this.elevator.stopHere();
				}
				// Wait a bit before checking again
				await new Promise((resolve) => setTimeout(resolve, 100));
			} else {
				// Process next request in queue
				await this.processNextRequest();
			}
		}
	}

	/**
	 * Stop the elevator service
	 */
	stop(): void {
		this.isRunning = false;
		console.log(`[${this.elevator.getId()}] Stopping elevator service`);
	}

	/**
	 * Process the next request using the scheduler
	 * Principle: KISS - straightforward request handling
	 */
	private async processNextRequest(): Promise<void> {
		const nextFloor = this.scheduler.scheduleNextFloor(
			this.elevator.getCurrentFloor(),
			this.elevator.getDirection(),
			this.requests,
		);

		if (nextFloor === -1) {
			return; // No valid floor to go to
		}

		// Move to the scheduled floor
		await this.elevator.moveToFloor(nextFloor);

		// Open and close doors for all requests at this floor
		const requestsAtFloor = this.requests.filter((r) =>
			r.involvesFloor(nextFloor),
		);
		if (requestsAtFloor.length > 0) {
			await this.elevator.openDoors();

			// Remove processed requests
			requestsAtFloor.forEach((request) => {
				this.removeRequest(request);
				console.log(
					`[${this.elevator.getId()}] Processed request: ` +
						`Floor ${request.fromFloor} → ${request.toFloor}`,
				);
			});

			await this.elevator.closeDoors();
		}
	}

	/**
	 * Manually move the elevator to a floor immediately
	 * Used for testing or special cases
	 */
	async moveToFloor(floor: number): Promise<void> {
		await this.elevator.moveToFloor(floor);
	}
}
