# Scheduling Core

## Overview

Shared library package implementing the timetable scheduling generation algorithm. It validates resource availability and resolves conflict allocations.

## Key files

| File | Owns |
|---|---|
| [generator.ts](generator.ts) | Priority queue slot allocator |
| [constraints.ts](constraints.ts) | Clash validations for room capacity, lecturer status, and level busy matrices |
| [resolver.ts](resolver.ts) | Conflict resolution and backtracking helpers |
| [statistics.ts](statistics.ts) | Timetable scheduling performance indicators |
| [validate.ts](validate.ts) | Pre generation inventory checklist validator |

## Conventions

- Keep the scheduling logic pure TypeScript with zero external database dependencies.
- Retain decoupling so the scheduling logic can execute in Convex serverless actions or client side sandboxes.

## Related specs

- [architecture.md](../../context/context/architecture.md) (Architecture overview)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
