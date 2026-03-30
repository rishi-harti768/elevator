/**
 * Request model - Represents a single elevator request
 * Principle: Single Responsibility - only responsible for representing a request
 * Principle: Immutability - requests are immutable using readonly properties
 */

import type { Direction, IRequest } from "../types/index";

export class Request implements IRequest {
	readonly fromFloor: number;
	readonly toFloor: number;
	readonly direction: Direction;
	readonly isInternalRequest: boolean;
	readonly timestamp: number;

	constructor(
		fromFloor: number,
		toFloor: number,
		isInternalRequest: boolean = false,
	) {
		this.fromFloor = fromFloor;
		this.toFloor = toFloor;
		this.isInternalRequest = isInternalRequest;

		// Principle: DRY - determine direction once, reuse everywhere
		this.direction = this.determineDirection();
		this.timestamp = Date.now();
	}

	/**
	 * Determine the direction of travel based on from/to floors
	 * Principle: Single Responsibility - only determines direction logic
	 */
	private determineDirection(): Direction {
		if (this.toFloor > this.fromFloor) return "UP" as const;
		if (this.toFloor < this.fromFloor) return "DOWN" as const;
		return "NONE" as const;
	}

	/**
	 * Check if this request involves a specific floor
	 * Useful for matching requests to elevators
	 */
	public involvesFloor(floor: number): boolean {
		return this.fromFloor === floor || this.toFloor === floor;
	}

	/**
	 * Check if request is still valid (not executed/outdated)
	 * For interview-level system, requests don't expire
	 */
	public isValid(): boolean {
		return true;
	}
}
