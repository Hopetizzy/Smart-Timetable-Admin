# Convex Backend

## Overview

Serverless backend providing the database schema, user authentication, and API endpoints for queries and mutations.

## Key files

| File | Owns |
|---|---|
| [schema.ts](schema.ts) | Database tables and indexing configurations |
| [auth.ts](auth.ts) | Role based authorization policies |
| [users.ts](users.ts) | User creation and retrieval procedures |
| [departments.ts](departments.ts) | Departments management endpoints |
| [levels.ts](levels.ts) | Academic levels setup and department joins |
| [lecturers.ts](lecturers.ts) | Lecturer directory and user synchronization |
| [rooms.ts](rooms.ts) | Rooms management endpoints |
| [timeSlots.ts](timeSlots.ts) | Time slots configuration endpoints |
| [courses.ts](courses.ts) | Course allocations and joins |
| [availability.ts](availability.ts) | Lecturer availability overrides grid checks |

## Commands

```bash
# Start backend development server in sync mode
npx convex dev
```

## Conventions

- Verify active user sessions and roles on every query/mutation.
- Implement complex logic or heavy scheduling runs inside Convex actions instead of transactions.

## Related specs

- [architecture.md](../context/context/architecture.md) (Architecture overview)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
