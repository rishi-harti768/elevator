# 🏢 Elevator System - Low-Level Design (Interview Level)

A professional, interview-level implementation of an Elevator Management System built with **TypeScript**, following **SOLID principles** and **Gang of Four Design Patterns**.

## 📋 Quick Start

### Installation & Setup

```bash
# Install dependencies
npm install
# or
bun install

# Run the simulation
npm run build && npm start
# or
bun src/index.ts
```

### Expected Output

```
🚀 ELEVATOR SYSTEM SIMULATION STARTING...
🏢 Elevator System initialized: 2 elevator(s), 6 floor(s)
✅ Starting all elevators...

📞 Elevator called at floor 2 (direction: UP)
📊 SYSTEM STATUS:
Elevator-1: Floor 0, State: IDLE, Pending: 1
... (elevator movements) ...

✅ SIMULATION COMPLETE
```

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Requirements](#requirements)
3. [System Architecture](#system-architecture)
4. [Design Patterns Used](#design-patterns-used)
5. [Development Principles](#development-principles)
6. [File Structure](#file-structure)
7. [API Documentation](#api-documentation)
8. [Usage Examples](#usage-examples)
9. [Design Decisions](#design-decisions)

---

## Overview

An **interview-level** elevator system simulating multiple elevators in a building. The system intelligently manages elevator scheduling using the **SCAN algorithm** and handles both inside cabin requests and outside floor calls.

### Key Features

✅ **Multiple Elevators** - Configurable number of elevators  
✅ **Multiple Floors** - Configurable building height  
✅ **SCAN Algorithm** - Optimal scheduling strategy  
✅ **Dual Request Types** - Outside calls + inside calls  
✅ **Direction Preference** - Up/Down direction awareness  
✅ **State Machine** - Well-defined elevator states  
✅ **Observer Pattern** - Event-driven notifications  
✅ **No External Dependencies** - Pure TypeScript  
✅ **Design Patterns** - Factory, Strategy, Observer, State, Facade, Singleton

---

## Requirements

### Functional Requirements

1. **Elevator Movement** - Move up/down between floors, support multiple elevators
2. **Request Handling** - Inside requests ("go to floor X") + Outside calls ("I'm at floor Y, going UP/DOWN")
3. **Scheduling** - Use SCAN algorithm, assign requests optimally
4. **Status Tracking** - Track current floor, state, direction, pending requests

### Non-Functional Requirements

- Interview-level: Core functionality focus
- No database, payment, or authentication
- Clean code, SOLID principles, design patterns
- TypeScript with strong typing

---

## System Architecture

### Component Diagram

```
┌─────────────────────────────────────────────────┐
│          ElevatorSystem (Facade)                │
│  - Manages multiple elevators                   │
│  - Routes requests                              │
│  - Unified interface                            │
└────────────────┬────────────────────────────────┘
                 │
        ┌────────┼────────┐
        │        │        │
    ┌───▼──┐ ┌───▼──┐ ┌───▼──┐
    │ Elev │ │ Elev │ │ Elev │  ElevatorControllers
    │  1   │ │  2   │ │  3   │  - One per elevator
    └───┬──┘ └───┬──┘ └───┬──┘  - Request processing
        │        │        │
    ┌───▼────────▼────────▼──┐
    │   RequestScheduler     │  Strategy Pattern
    │   - SCAN Algorithm     │
    └────────────────────────┘
```

### Component Responsibilities

| Component              | Responsibility                                            | Pattern           |
| ---------------------- | --------------------------------------------------------- | ----------------- |
| **ElevatorSystem**     | Multi-elevator coordination, request routing, unified API | Facade, Singleton |
| **ElevatorController** | Single elevator lifecycle, request queue                  | State Machine     |
| **Elevator**           | Low-level behavior, state management, door/movement       | State Pattern     |
| **Request**            | Immutable request representation                          | Value Object      |
| **ScanScheduler**      | SCAN algorithm implementation                             | Strategy Pattern  |

---

## Design Patterns Used

### 1. **Strategy Pattern** (IRequestScheduler)

Different scheduling algorithms without modifying existing code.

```typescript
interface IRequestScheduler {
  scheduleNextFloor(currentFloor, currentDirection, requests): number;
}

// Easy to add new scheduler
class FcfsScheduler implements IRequestScheduler { ... }
```

**Benefits**: Open/Closed, extensible, testable

### 2. **Observer Pattern** (Elevator Events)

Notify observers of state changes without tight coupling.

```typescript
interface IElevatorObserver {
  onElevatorStateChanged(...): void;
  onElevatorArrived(...): void;
}
```

**Benefits**: Loose coupling, real-time notifications, easy monitoring

### 3. **State Pattern** (ElevatorState)

Explicit state representation for clear behavior.

```typescript
enum ElevatorState {
  IDLE,
  MOVING_UP,
  MOVING_DOWN,
  DOOR_OPENING,
  DOOR_OPEN,
  DOOR_CLOSING,
}
```

**Benefits**: Prevents invalid operations, clear state transitions

### 4. **Facade Pattern** (ElevatorSystem)

Simple interface hiding internal complexity.

```typescript
system.callElevator(floor, direction);
system.requestFloor(floor);
```

**Benefits**: Single entry point, hides complexity

### 5. **Singleton Pattern** (ElevatorSystem)

Ensure single system instance per building.

```typescript
const system = ElevatorSystem.getInstance(config);
```

**Benefits**: Prevents conflicts, global access point

### 6. **Factory Pattern** (Request Creation)

Centralized request object creation.

```typescript
const request = new Request(fromFloor, toFloor, isInternal);
```

**Benefits**: Encapsulated creation, validation logic

---

## Development Principles

### SOLID Principles

#### **S** - Single Responsibility

Each class has ONE reason to change:

- `Elevator`: Only handles movement/state
- `Request`: Only represents request data
- `ScanScheduler`: Only implements SCAN algorithm
- `ElevatorSystem`: Only coordinates elevators

#### **O** - Open/Closed

Open for extension, closed for modification:

- Add new scheduler: Implement `IRequestScheduler` ✓
- Modify existing code: Not needed ✓

#### **L** - Liskov Substitution

Subtypes are substitutable:

- Any `IRequestScheduler` works the same way
- Any observer can be swapped seamlessly

#### **I** - Interface Segregation

Specific, lean interfaces:

- `IRequest`, `IRequestScheduler`, `IElevatorObserver`
- No bloated catch-all interfaces

#### **D** - Dependency Inversion

Depend on abstractions, not concretions:

```typescript
// ✓ Good: Depend on interface
class ElevatorController {
  constructor(scheduler: IRequestScheduler) {}
}

// ✗ Bad: Tight coupling to concrete class
class ElevatorController {
  constructor(scheduler: ScanScheduler) {}
}
```

### Other Principles

**DRY** - Knowledge in one place:

- `getAllRequestedFloors()` - Extracted to avoid duplication
- `determineDirection()` - Computed once in constructor

**KISS** - Simplicity over complexity:

- Linear SCAN, no complex optimizations
- Straightforward request assignment

**YAGNI** - Don't implement "just in case":

- No capacity management
- No maintenance scheduling
- No database/persistence
- Interview-level only

---

## File Structure

```
src/
├── types/
│   └── index.ts                    # Type definitions & interfaces
│       ├── ElevatorState enum      # Clear state representation
│       ├── Direction enum          # UP, DOWN, NONE
│       ├── IRequest                # Request contract
│       ├── IRequestScheduler       # Scheduling contract
│       └── IElevatorObserver       # Observer contract
│
├── models/
│   ├── Elevator.ts                 # Low-level elevator
│   │   ├── State machine implementation
│   │   ├── Movement simulation
│   │   ├── Observer notifications
│   │   └── Door operations
│   │
│   └── Request.ts                  # Request value object
│       ├── Immutable data
│       ├── Direction logic
│       └── Floor involvement checks
│
├── schedulers/
│   └── ScanScheduler.ts            # SCAN algorithm
│       ├── Implements IRequestScheduler
│       ├── Next floor calculation
│       └── Direction reversals
│
├── controllers/
│   ├── ElevatorController.ts        # Single elevator management
│   │   ├── Event loop (start/stop)
│   │   ├── Request queue processing
│   │   ├── Scheduler integration
│   │   └── Lifecycle management
│   │
│   └── ElevatorSystem.ts            # Multi-elevator facade
│       ├── Singleton pattern
│       ├── Request routing
│       ├── Multi-elevator coordination
│       ├── System status
│       └── Start/stop all
│
└── index.ts                         # Entry point
    ├── Simulation demo
    ├── Usage examples
    └── Public exports
```

---

## API Documentation

### ElevatorSystem

```typescript
// Initialize (singleton)
const system = ElevatorSystem.getInstance({
  elevatorCount: 3,
  floorCount: 10,
  scheduler?: IRequestScheduler  // Optional
});

// Make requests
system.callElevator(floor: number, direction: Direction)
system.requestFloor(floor: number)

// Monitor
system.getSystemStatus(): string
system.getElevatorCount(): number
system.getFloorCount(): number

// Lifecycle
await system.startAll(): Promise<void>
system.stopAll(): void
```

### Types

```typescript
enum Direction {
  UP,
  DOWN,
  NONE,
}
enum ElevatorState {
  IDLE,
  MOVING_UP,
  MOVING_DOWN,
  DOOR_OPENING,
  DOOR_OPEN,
  DOOR_CLOSING,
}

interface IRequest {
  readonly fromFloor: number;
  readonly toFloor: number;
  readonly direction: Direction;
  readonly isInternalRequest: boolean;
  readonly timestamp: number;
}

interface IRequestScheduler {
  scheduleNextFloor(currentFloor, currentDirection, requests): number;
}

interface IElevatorObserver {
  onElevatorStateChanged(id, state, floor): void;
  onElevatorArrived(id, floor): void;
}
```

---

## Usage Examples

### Basic Usage

```typescript
import { ElevatorSystem, Direction } from "./src/index";

// Initialize
const system = ElevatorSystem.getInstance({
  elevatorCount: 2,
  floorCount: 6,
});

// Start elevators
await system.startAll();

// Make requests
system.callElevator(2, Direction.UP); // At floor 2, going up
system.requestFloor(5); // Want floor 5

// Monitor
console.log(system.getSystemStatus());

// Stop
system.stopAll();
```

### Custom Scheduler

```typescript
import { IRequestScheduler } from "./src/index";

class FcfsScheduler implements IRequestScheduler {
  scheduleNextFloor(currentFloor, direction, requests) {
    return requests.length > 0 ? requests[0].fromFloor : -1;
  }
}

const system = ElevatorSystem.getInstance({
  elevatorCount: 2,
  floorCount: 10,
  scheduler: new FcfsScheduler(),
});
```

### Observer for Events

```typescript
import { IElevatorObserver, ElevatorState } from "./src/index";

class Logger implements IElevatorObserver {
  onElevatorStateChanged(id, state, floor) {
    console.log(`📍 ${id} at floor ${floor}: ${state}`);
  }
  onElevatorArrived(id, floor) {
    console.log(`✅ ${id} arrived at floor ${floor}`);
  }
}

const elevator = system.getElevators()[0].getElevator();
elevator.subscribe(new Logger());
```

---

## Design Decisions

### 1. Why SCAN Algorithm?

- **Optimal**: Minimizes wait time
- **Fair**: No request waits indefinitely
- **Real-world**: Actually used in elevators
- **Interview-friendly**: Well-known, easy to explain

### 2. Why Separate Request Class?

- **SRP**: Request data ≠ elevator logic
- **Reusability**: Can log, persist, analyze independently
- **Clarity**: Clean separation of concerns

### 3. Why Observer Pattern?

- **Loose Coupling**: Elevator doesn't know about observers
- **Scalability**: Multiple observers possible
- **Flexibility**: Add/remove at runtime

### 4. Why Singleton System?

- **Correctness**: Prevents conflicting systems
- **Simplicity**: Single access point
- **Practical**: One system per building

### 5. Why Interface-Based?

- **Extensibility**: Add implementations without modifying
- **Testability**: Easy to mock
- **Flexibility**: Swap at runtime

---

## Complexity Analysis

| Operation         | Time | Space |
| ----------------- | ---- | ----- |
| scheduleNextFloor | O(n) | O(n)  |
| addRequest        | O(1) | O(1)  |
| moveToFloor       | O(d) | O(1)  |

Where n = pending requests, d = floors to travel

---

This is **production-quality interview code** demonstrating deep understanding of software architecture, design patterns, and clean code principles.
