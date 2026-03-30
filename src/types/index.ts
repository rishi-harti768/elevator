/**
 * Type definitions for the Elevator System
 * Defines enums and interfaces that serve as contracts for the system
 */

/**
 * Type: Direction - Represents movement direction
 */
export type Direction = "UP" | "DOWN" | "NONE";

/**
 * Type: ElevatorState - Represents the current state of an elevator
 * Pattern: State Pattern - elevator behavior changes based on its state
 */
export type ElevatorState =
	| "IDLE"
	| "MOVING_UP"
	| "MOVING_DOWN"
	| "DOOR_OPENING"
	| "DOOR_OPEN"
	| "DOOR_CLOSING";

/**
 * Interface: IRequest - Contract for elevator requests
 * Pattern: Strategy Pattern - requests can have different types
 * Principle: Interface Segregation - minimal required properties
 */
export interface IRequest {
	readonly fromFloor: number;
	readonly toFloor: number;
	readonly direction: Direction;
	readonly isInternalRequest: boolean;
	readonly timestamp: number;
	involvesFloor(floor: number): boolean;
}

/**
 * Interface: IElevatorObserver - Observer pattern implementation
 * Principle: Dependency Inversion - depend on abstraction, not concrete observer implementations
 * Allows external systems to react to elevator state changes
 */
export interface IElevatorObserver {
	onElevatorStateChanged(
		elevatorId: string,
		newState: ElevatorState,
		currentFloor: number,
	): void;
	onElevatorArrived(elevatorId: string, floor: number): void;
}

/**
 * Interface: IRequestScheduler - Contract for scheduling algorithms
 * Pattern: Strategy Pattern - algorithms are interchangeable
 * Principle: Open/Closed - new algorithms can be added without modifying existing code
 */
export interface IRequestScheduler {
	/**
	 * Schedule requests and return the next floor to visit
	 * @param currentFloor - Current floor of the elevator
	 * @param currentDirection - Current direction of the elevator
	 * @param requests - Pending requests
	 * @returns Next floor to visit, or -1 if no more requests
	 */
	scheduleNextFloor(
		currentFloor: number,
		currentDirection: Direction,
		requests: IRequest[],
	): number;
}
