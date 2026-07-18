# Rationale: Validation and Scheduling Engine Specs

## Context
Creating a weekly academic timetable manually is a complex task. It must satisfy classroom availability limits, student level schedules, and lecturer availability constraints. If these constraints clash, classes overlap and create scheduling conflicts. An automated scheduler is required to resolve these resources constraints.

## Options considered

### Option 1: Pure TypeScript Engine with Backtracking and Wizard UI (Recommended)
This approach builds the scheduling allocation algorithm in a pure TypeScript package (`packages/scheduling`) with zero external database dependencies. The backend loads setup records into memory, passes them to the algorithm, and receives draft entries to save.
- **Pros**: Highly portable, easy to run in frontend browser sandboxes or cloud serverless environments, fast execution, deterministic sorting.
- **Cons**: High memory usage for very large datasets (not an issue for ordinary school sizes).

### Option 2: Database Centric Algorithm
This approach runs scheduling logic directly inside database transactions or procedural queries, evaluating available slots dynamically at each step.
- **Pros**: Minimal memory usage.
- **Cons**: High database resource usage, slow transactions, couples core logic tightly to database schema.

## Rationale
We chose Option 1 because maintaining a decoupled, pure TypeScript scheduling engine allows it to run anywhere (in client side browsers or serverless functions). A maximum backtracking depth of 5 steps prevents infinite search loops and serverless timeouts. A stepped wizard guides administrators step by step, allowing them to audit and resolve setup errors before running the allocation algorithm.
