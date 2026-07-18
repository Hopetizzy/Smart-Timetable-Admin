# System Architecture

## Stack Overview

The **Smart Timetable Scheduling and Management System (STSMS)** utilizes a modern, real-time architecture optimized for rapid data synchronization and decoupled business logic.

| Layer | Tool / Technology | Purpose |
| :--- | :--- | :--- |
| **Monorepo Manager** | npm Workspaces (or pnpm/Yarn) | Manages client apps and shared packages in one repository. |
| **Backend & Realtime Sync** | Convex | Serverless backend supplying database, authentication, file storage, and reactive queries/mutations. |
| **Admin Client (Web)** | React 19 + Vite + TypeScript | Web application for administrators to manage inventory and run draft generation. |
| **Mobile Client (Lecturer/Student)**| React Native + Expo | Multiplatform mobile application using Expo Router and Zustand local state. |
| **UI Frameworks** | Tailwind CSS v4 (Web) / NativeWind (Mobile) | Consistent styling utilities using custom Design Tokens. |
| **UI Primitive Libraries** | shadcn/ui (Web) / React Native Paper (Mobile) | Pre-built, accessible UI components. |
| **Validation Engine** | Zod | Shared validation schemas for forms and API parameters. |
| **Scheduling Core** | TypeScript | Pure JS/TS implementation of the timetable generation algorithm. |

---

## Folder Structure

The project is organised as a monorepo to promote maximum reuse of business logic, database functions, and types between the admin dashboard and mobile client.

```
smart-timetable/
├── apps/
│   ├── admin/                    → Admin Portal (Vite + React 19)
│   │   ├── src/
│   │   │   ├── components/       → Web UI components (dashboard widgets, setup tables)
│   │   │   ├── pages/            → Dashboard, setup pages, generation workspace
│   │   │   ├── main.tsx          → Entry point
│   │   │   └── index.css         → Tailwind v4 styles
│   │   └── package.json
│   │
│   ├── mobile/                   → Lecturer & Student Portal (React Native + Expo)
│   │   ├── app/                  → Expo Router pages (auth, home, timetable, profile)
│   │   ├── components/           → Mobile-specific components (day view list, notices list)
│   │   ├── store/                → Zustand local state stores (auth, offline schedules)
│   │   └── package.json
│   │
│   └── docs/                     → Product designs and developer documentation
│
├── packages/                     → Shared modules
│   ├── types/                    → Shared TypeScript definitions (User, Course, Room, etc.)
│   ├── validation/               → Zod schemas (LoginSchema, RoomSchema, CourseSchema)
│   ├── constants/                → Global constants (day definitions, class hours, color mappings)
│   ├── utils/                    → Helper functions (date formatting, search filters)
│   └── scheduling/               → Decoupled Timetable Engine:
│       ├── validate.ts           → Pre-generation inventory validations
│       ├── constraints.ts        → Clash checks (lecturer, room, level busy status)
│       ├── generator.ts          → Sorting queue and slot-room allocator
│       ├── resolver.ts           → Conflict resolution and backtracking helpers
│       └── statistics.ts         → Summarizes schedule quality metrics
│
├── convex/                       → Convex serverless backend
│   ├── schema.ts                 → Database collections and index configurations
│   ├── auth.ts                   → Authentication strategies (Convex Auth)
│   ├── users.ts                  → User mutation and query handlers
│   ├── departments.ts            → Department CRUD mutations
│   ├── levels.ts                 → Level CRUD mutations
│   ├── lecturers.ts              → Lecturer CRUD mutations
│   ├── courses.ts                → Course CRUD and lecturer assignment endpoints
│   ├── rooms.ts                  → Classroom CRUD mutations
│   ├── timeSlots.ts              → Configures day-hour slots
│   ├── availability.ts           → Lecturer availability matrices
│   ├── timetables.ts             → Draft and published timetable storage
│   ├── scheduler.ts              → Back-end triggers for the timetable engine
│   └── http.ts                   → Exposes public webhooks (e.g., PDF generation triggers)
│
└── package.json                  → Root workspaces configuration
```

---

## Architectural Boundaries

* **Decoupled Engine**: The scheduling logic in `packages/scheduling` is completely pure. It does not import React, node-specific modules, or database-specific drivers. It takes in structured arrays (`courses[]`, `rooms[]`, `slots[]`, `lecturers[]`) and outputs a structured draft schedule. This guarantees that the engine can be run either on the serverless Convex runtime or client-side on the Admin React portal.
* **Database Access**: Frontends (Web and Mobile) do not execute raw queries. All reads are bound to Convex queries (which automatically create realtime socket subscriptions). All writes are bound to Convex mutations which run transactionally.
* **Role Enforcement**: Every Convex mutation validates the user's active session and verifies that their role (`Admin`, `Lecturer`, `Student`) has the permissions required for that action.

---

## Data Flow Workflows

### 1. Admin Resource Management
```
Admin modifies Lecturer grid in apps/admin
        ↓
Trigger Convex mutation: convex/lecturers.ts -> updateLecturer()
        ↓
Convex applies transaction & updates database
        ↓
Socket connection pushes changes to all subscribed web clients instantly
        ↓
Dashboard status widget dynamically updates metrics
```

### 2. Timetable Generation Workspace
```
Admin clicks "Generate" in apps/admin (Workspace Step 3)
        ↓
Call Convex action: convex/scheduler.ts -> generateDraftSchedule()
        ↓
Backend retrieves all resource data from tables
        ↓
Import packages/scheduling/generator.ts
        ↓
Validate resources -> Priority-sort courses -> Iterate & allocate slot/room
        ↓
Apply packages/scheduling/constraints.ts validator on every allocation:
        ├── Lecturer clash?
        ├── Room clash?
        └── Student level clash?
        ↓
Resolve clashes using packages/scheduling/resolver.ts (alternative search)
        ↓
Save output as Draft Timetable document in database
        ↓
Realtime subscription pushes updated draft to apps/admin for visual review (Workspace Step 4)
```

### 3. Student/Lecturer mobile view
```
Admin clicks "Publish Draft" in apps/admin (Workspace Step 5)
        ↓
Trigger Convex mutation: publishTimetable()
        ├── Set draft status to "published"
        └── Set previous published timetable status to "archived"
        ↓
Convex push notifications target Lecturer/Student mobile devices
        ↓
apps/mobile receives updated schedule and syncs to Zustand local cache
        ↓
Responsive day/week calendar grids render the new timetable
```

---

## Convex Database Schema

Detailed in `convex/schema.ts` using Convex type definitions:

### `users`
* `_id`: Id("users")
* `fullName`: v.string()
* `email`: v.string()
* `passwordHash`: v.string()
* `role`: v.union(v.literal("admin"), v.literal("lecturer"), v.literal("student"))
* `matricNumber`: v.optional(v.string())
* `staffId`: v.optional(v.string())
* `departmentId`: v.optional(v.id("departments"))
* `phone`: v.optional(v.string())
* `photoUrl`: v.optional(v.string())
* `createdAt`: v.number()

### `departments`
* `_id`: Id("departments")
* `name`: v.string()
* `code`: v.string()
* `hod`: v.optional(v.string())

### `levels`
* `_id`: Id("levels")
* `departmentId`: v.id("departments")
* `levelName`: v.union(v.literal("ND I"), v.literal("ND II"), v.literal("HND I"), v.literal("HND II"))

### `lecturers`
* `_id`: Id("lecturers")
* `userId`: v.optional(v.id("users"))
* `name`: v.string()
* `email`: v.string()
* `phone`: v.optional(v.string())
* `departmentId`: v.id("departments")
* `status`: v.union(v.literal("Active"), v.literal("Inactive"))

### `courses`
* `_id`: Id("courses")
* `code`: v.string()
* `title`: v.string()
* `creditUnit`: v.number()
* `semester`: v.union(v.literal("First"), v.literal("Second"))
* `levelId`: v.id("levels")
* `departmentId`: v.id("departments")
* `lecturerId`: v.id("lecturers")

### `rooms`
* `_id`: Id("rooms")
* `roomName`: v.string()
* `roomType`: v.union(v.literal("Lecture Hall"), v.literal("Laboratory"))
* `capacity`: v.number()
* `features`: v.array(v.string()) // e.g. ["Projector", "AC", "Whiteboard", "Fan"]
* `status`: v.union(v.literal("Available"), v.literal("Maintenance"))

### `timeSlots`
* `_id`: Id("timeSlots")
* `day`: v.union(v.literal("Monday"), v.literal("Tuesday"), v.literal("Wednesday"), v.literal("Thursday"), v.literal("Friday"))
* `startTime`: v.string() // e.g. "08:00 AM"
* `endTime`: v.string() // e.g. "09:30 AM"
* `slotCode`: v.string() // e.g. "M1", "M2"

### `availability`
* `_id`: Id("availability")
* `lecturerId`: v.id("lecturers")
* `timeSlotId`: v.id("timeSlots")
* `available`: v.boolean()

### `timetables`
* `_id`: Id("timetables")
* `version`: v.string() // e.g. "Version 1"
* `session`: v.string() // e.g. "2023/2024"
* `semester`: v.union(v.literal("First"), v.literal("Second"))
* `generatedBy`: v.id("users")
* `generatedAt`: v.number()
* `status`: v.union(v.literal("draft"), v.literal("published"), v.literal("archived"))
* `statistics`: v.object({
    totalCourses: v.number(),
    scheduledCourses: v.number(),
    unscheduledCourses: v.number(),
    conflictsResolved: v.number(),
    roomsUsed: v.number()
  })

### `timetableEntries`
* `_id`: Id("timetableEntries")
* `timetableId`: v.id("timetables")
* `courseId`: v.id("courses")
* `roomId`: v.id("rooms")
* `lecturerId`: v.id("lecturers")
* `levelId`: v.id("levels")
* `departmentId`: v.id("departments")
* `timeSlotId`: v.id("timeSlots")
