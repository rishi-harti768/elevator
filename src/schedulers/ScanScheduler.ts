/**
 * SCAN Scheduler - Implements the SCAN algorithm
 * Pattern: Strategy Pattern - algorithm can be swapped with other schedulers
 * Algorithm: Elevator moves in one direction, picks up all requests in that direction,
 * then reverses and does the same for the opposite direction
 *
 * Principle: Single Responsibility - only responsible for scheduling logic
 * Principle: Open/Closed - can be replaced with other scheduler implementations
 */

import type { Direction, IRequest, IRequestScheduler } from "../types/index";

export class ScanScheduler implements IRequestScheduler {
	/**
	 * Schedule next floor using SCAN algorithm
	 * @param currentFloor - Current floor of the elevator
	 * @param currentDirection - Current direction of movement
	 * @param requests - Pending requests
	 * @returns Next floor to visit, or -1 if no requests
	 */
	scheduleNextFloor(
		currentFloor: number,
		currentDirection: Direction,
		requests: IRequest[],
	): number {
		if (requests.length === 0) {
			return -1; // No requests
		}

		// Principle: DRY - get all unique floors involved in requests
		const allFloors = this.getAllRequestedFloors(requests);

		if (allFloors.length === 0) {
			return -1;
		}

		// When elevator is IDLE (NONE direction), decide initial direction
		if (currentDirection === "NONE") {
			return this.decideInitialDirection(currentFloor, allFloors);
		}

		// Get floors ahead in current direction
		const floorsAhead =
			currentDirection === "UP"
				? allFloors.filter((f) => f > currentFloor).sort((a, b) => a - b)
				: allFloors.filter((f) => f < currentFloor).sort((a, b) => b - a);

		// If there are floors in the current direction, go to the nearest one
		if (floorsAhead.length > 0) {
			const nextFloor = floorsAhead[0];
			if (nextFloor !== undefined) {
				return nextFloor;
			}
		}

		// No floors ahead, reverse direction and go to the farthest floor in opposite direction
		const opposite =
			currentDirection === "UP" ? ("DOWN" as const) : ("UP" as const);
		return this.scheduleNextFloor(currentFloor, opposite, requests);
	}

	/**
	 * Extract all unique floors from requests
	 * Principle: DRY - single method to get all floors
	 */
	private getAllRequestedFloors(requests: IRequest[]): number[] {
		const floors = new Set<number>();
		requests.forEach((request) => {
			floors.add(request.fromFloor);
			floors.add(request.toFloor);
		});
		return Array.from(floors).sort((a, b) => a - b);
	}

	/**
	 * Decide initial direction when elevator is IDLE
	 * Logic: Go towards the nearest request
	 */
	private decideInitialDirection(
		currentFloor: number,
		allFloors: number[],
	): number {
		// Principle: KISS - simple logic, just go to nearest floor
		const nearest = allFloors.reduce((prev, curr) =>
			Math.abs(curr - currentFloor) < Math.abs(prev - currentFloor)
				? curr
				: prev,
		);
		return nearest;
	}
}
