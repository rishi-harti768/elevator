/**
 * Elevator model - Represents a single elevator
 * Pattern: State Pattern - elevator behavior depends on its current state
 * Pattern: Observer Pattern - notifies observers of state changes
 * Principle: Single Responsibility - manages elevator state and movement only
 * Principle: Encapsulation - private state, public interface
 */

import type {
	Direction,
	ElevatorState,
	IElevatorObserver,
	IRequest,
} from "../types/index";

export class Elevator {
	private readonly id: string;
	private currentFloor: number;
	private currentState: ElevatorState;
	private currentDirection: Direction;
	private doorOpenTime: number = 1000; // ms - time door stays open
	private movementTime: number = 1000; // ms - time to move between floors
	private readonly observers: IElevatorObserver[] = [];

	/**
	 * Create a new elevator
	 * @param id - Unique identifier for the elevator
	 * @param startFloor - Starting floor
	 */
	constructor(id: string, startFloor: number = 0) {
		this.id = id;
		this.currentFloor = startFloor;
		this.currentState = "IDLE" as const;
		this.currentDirection = "NONE" as const;
	}

	// ============ Getters ============

	getId(): string {
		return this.id;
	}

	getCurrentFloor(): number {
		return this.currentFloor;
	}

	getState(): ElevatorState {
		return this.currentState;
	}

	getDirection(): Direction {
		return this.currentDirection;
	}

	getMovementTime(): number {
		return this.movementTime;
	}

	// ============ Observer Pattern ============

	/**
	 * Register an observer to be notified of state changes
	 * Pattern: Observer Pattern - allows loose coupling from observers
	 */
	subscribe(observer: IElevatorObserver): void {
		if (!this.observers.includes(observer)) {
			this.observers.push(observer);
		}
	}

	/**
	 * Unregister an observer
	 */
	unsubscribe(observer: IElevatorObserver): void {
		const index = this.observers.indexOf(observer);
		if (index > -1) {
			this.observers.splice(index, 1);
		}
	}

	/**
	 * Notify all observers of state change
	 * Principle: DRY - single place for state change notification
	 */
	private notifyStateChange(): void {
		this.observers.forEach((observer) => {
			observer.onElevatorStateChanged(
				this.id,
				this.currentState,
				this.currentFloor,
			);
		});
	}

	/**
	 * Notify all observers that elevator has arrived at floor
	 */
	private notifyArrived(): void {
		this.observers.forEach((observer) => {
			observer.onElevatorArrived(this.id, this.currentFloor);
		});
	}

	// ============ State Management ============

	/**
	 * Move elevator to a target floor
	 * Returns a promise that resolves when movement is complete
	 * Principle: Single Responsibility - only handles movement logic
	 */
	async moveToFloor(targetFloor: number): Promise<void> {
		if (targetFloor === this.currentFloor) {
			return; // Already at target
		}

		// Determine direction based on target
		const newDirection =
			targetFloor > this.currentFloor ? ("UP" as const) : ("DOWN" as const);
		this.currentDirection = newDirection;
		this.currentState =
			newDirection === "UP" ? ("MOVING_UP" as const) : ("MOVING_DOWN" as const);

		this.notifyStateChange();

		// Calculate number of floors to travel
		const floorsToTravel = Math.abs(targetFloor - this.currentFloor);
		const totalTime = floorsToTravel * this.movementTime;

		// Simulate movement
		await new Promise((resolve) => setTimeout(resolve, totalTime));

		// Update floor and arrive
		this.currentFloor = targetFloor;
		this.currentDirection = "NONE" as const;
		this.notifyArrived();
	}

	/**
	 * Open doors at current floor
	 */
	async openDoors(): Promise<void> {
		this.currentState = "DOOR_OPENING" as const;
		this.notifyStateChange();

		// Simulate door opening animation
		await new Promise((resolve) => setTimeout(resolve, 300));

		this.currentState = "DOOR_OPEN" as const;
		this.notifyStateChange();

		// Keep doors open for specified time
		await new Promise((resolve) => setTimeout(resolve, this.doorOpenTime));
	}

	/**
	 * Close doors at current floor
	 */
	async closeDoors(): Promise<void> {
		this.currentState = "DOOR_CLOSING" as const;
		this.notifyStateChange();

		// Simulate door closing animation
		await new Promise((resolve) => setTimeout(resolve, 300));

		this.currentState = "IDLE" as const;
		this.notifyStateChange();
	}

	/**
	 * Process a request: move to floor and open/close doors
	 */
	async processRequest(request: IRequest): Promise<void> {
		// Move to the pickup floor if not already there
		if (this.currentFloor !== request.fromFloor) {
			await this.moveToFloor(request.fromFloor);
		}

		// Open doors to let passenger in
		await this.openDoors();
		await this.closeDoors();

		// Move to destination floor
		await this.moveToFloor(request.toFloor);

		// Open doors to let passenger out
		await this.openDoors();
		await this.closeDoors();
	}

	/**
	 * Move one floor towards target destination
	 * Used by scheduler for granular control
	 */
	async moveOneFloor(direction: Direction): Promise<void> {
		if (direction === "UP") {
			this.currentFloor++;
			this.currentDirection = "UP" as const;
			this.currentState = "MOVING_UP" as const;
		} else if (direction === "DOWN") {
			this.currentFloor--;
			this.currentDirection = "DOWN" as const;
			this.currentState = "MOVING_DOWN" as const;
		}

		this.notifyStateChange();
		await new Promise((resolve) => setTimeout(resolve, this.movementTime));

		// Check if we've arrived at a floor with requests
		this.notifyArrived();
	}

	/**
	 * Stop at current floor
	 */
	async stopHere(): Promise<void> {
		this.currentDirection = "NONE" as const;
		this.currentState = "IDLE" as const;
		this.notifyStateChange();
	}
}
