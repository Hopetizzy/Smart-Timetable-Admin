# Admin Portal

## Overview

Web portal for administrators to configure academic resources and run timetable scheduling generation runs. It uses React 19, Vite, and TypeScript.

## Key files

| File | Owns |
|---|---|
| [src/App.tsx](src/App.tsx) | Root component layout and routing |
| [src/pages/Login.tsx](src/pages/Login.tsx) | Admin authentication screen |
| [src/pages/Departments.tsx](src/pages/Departments.tsx) | Departments management screen |
| [src/pages/Levels.tsx](src/pages/Levels.tsx) | Levels configuration screen |
| [src/pages/Lecturers.tsx](src/pages/Lecturers.tsx) | Lecturers directory screen |
| [src/pages/Rooms.tsx](src/pages/Rooms.tsx) | Classrooms inventory setup screen |
| [src/pages/TimeSlots.tsx](src/pages/TimeSlots.tsx) | Academic time slots screen |
| [src/pages/Courses.tsx](src/pages/Courses.tsx) | Course allocations directory screen |
| [src/pages/Availability.tsx](src/pages/Availability.tsx) | Lecturer availability matrix grid editor |

## Commands

```bash
# Start local Vite development server
npm run dev

# Compile TypeScript and build production bundle
npm run build

# Run oxlint checks
npm run lint
```

## Conventions

- Styling uses Tailwind CSS v4 variables.
- Rely on Convex reactive hooks (useQuery and useMutation) instead of fetch.

## Related specs

- [architecture.md](../../context/context/architecture.md) (Architecture overview)
- [build-plan.md](../../context/context/build-plan.md) (Build plan phases)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
