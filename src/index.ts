/**
 * ELEVATOR SYSTEM - Main Entry Point
 *
 * Interview-level implementation of an elevator system with:
 * ✓ Multiple elevators support
 * ✓ Multiple floors support
 * ✓ SCAN scheduling algorithm
 * ✓ Inside and outside calls
 * ✓ Direction preferences
 * ✓ Observer pattern for state changes
 * ✓ Design patterns and SOLID principles
 */

import { ElevatorSystem } from "./controllers/ElevatorSystem";

/**
 * === DEMO / SIMULATION ===
 *
 * This demonstrates the elevator system with:
 * - 2 elevators
 * - 6 floors (0-5)
 * - SCAN algorithm for scheduling
 * - Various requests from different sources
 */
async function runSimulation(): Promise<void> {
	console.log("🚀 ELEVATOR SYSTEM SIMULATION STARTING...\n");

	// Initialize system with 2 elevators and 6 floors
	const system = ElevatorSystem.getInstance({
		elevatorCount: 2,
		floorCount: 6,
		// scheduler defaults to ScanScheduler
	});

	// Start all elevators (non-blocking - runs in background)
	const systemPromise = system.startAll();

	// Add a small delay to ensure elevators are ready
	await new Promise((resolve) => setTimeout(resolve, 500));

	// Simulate various requests
	console.log("\n📥 CREATING REQUESTS...\n");

	// Outside calls (at a floor, wanting to go up/down)
	system.callElevator(2, "UP"); // At floor 2, wants to go up
	system.callElevator(4, "DOWN"); // At floor 4, wants to go down

	await new Promise((resolve) => setTimeout(resolve, 1000));

	// Inside requests (inside cabin, requesting floor)
	system.requestFloor(5); // Request floor 5
	system.requestFloor(1); // Request floor 1

	await new Promise((resolve) => setTimeout(resolve, 1000));

	// More outside calls
	system.callElevator(0, "UP"); // Ground floor, going up
	system.callElevator(3, "DOWN"); // Floor 3, going down

	// Print status periodically
	for (let i = 0; i < 15; i++) {
		await new Promise((resolve) => setTimeout(resolve, 2000));
		console.log(system.getSystemStatus());
	}

	// Stop the system
	system.stopAll();
	console.log("\n✅ SIMULATION COMPLETE\n");
}

/**
 * === USAGE GUIDE ===
 *
 * To use the ElevatorSystem programmatically:
 *
 * 1. Initialize the system:
 *    const system = ElevatorSystem.getInstance({
 *      elevatorCount: 3,
 *      floorCount: 10
 *    });
 *
 * 2. Start all elevators:
 *    await system.startAll();
 *
 * 3. Call elevators:
 *    system.callElevator(2, 'UP');      // Outside call
 *    system.requestFloor(5);             // Inside call
 *
 * 4. Monitor status:
 *    console.log(system.getSystemStatus());
 *
 * 5. Stop when done:
 *    system.stopAll();
 */

// Run simulation if this is the main module
if (require.main === module) {
	runSimulation().catch(console.error);
}

// Export for use as a library
export { ElevatorSystem };
export { ElevatorController } from "./controllers/ElevatorController";
export { Elevator } from "./models/Elevator";
export { Request } from "./models/Request";
export { ScanScheduler } from "./schedulers/ScanScheduler";
export type {
	Direction,
	ElevatorState,
	IRequest,
	IElevatorObserver,
	IRequestScheduler,
} from "./types/index";
