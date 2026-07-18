# Progress Tracker

Update this file after every completed feature. Any developer reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 6 — Print Preview & Production (Week 6)  
**Last completed:** Bottom Navigation, Notification bell modal feed, Level/Department DB integrations, PDF print previews.  
**Next:** EAS Mobile Build & Production Release  

---

## Progress

### Phase 1 — Monorepo & Auth Setup (Week 1)
- [x] 01 Scaffold Monorepo structures (`apps/admin`, `apps/mobile`, `packages/`, `convex/`)
- [x] 02 Initialize Convex Backend configurations
- [x] 03 Setup Role-based database authentication rules (Convex Auth)
- [x] 04 Implement Admin Login screen UI (Web)
- [x] 05 Implement Student & Lecturer Login screen UI (Mobile)

### Phase 2 — Academic Core Management (Week 2)
- [/] 05b Onboarding and Auth Redesign (Mobile)
  - [x] Design it (spec): [0001](../../docs/specs/mobile/0001-onboarding-auth-redesign/index.md)
  - [x] Build it: /develop mobile onboarding and auth redesign
    - [x] Build static splash design and fade transition, satisfies AC-1, AC-7, AC-8
    - [x] Implement modern cards on role selection, satisfies AC-2, AC-7, AC-8
    - [x] Customize onboarding screen structure, satisfies AC-3, AC-4, AC-8
    - [x] Redesign adaptive login page with back navigation, satisfies AC-5, AC-6, AC-7, AC-8
  - [x] Verify it: /check verify mobile onboarding and auth redesign
  - [ ] Test it: /test mobile onboarding and auth redesign
- [x] 06 Departments Management Screen & Convex CRUD
  - [x] Design it (spec): [0001](../../docs/specs/admin/0001-admin-crud-pages/index.md)
  - [x] Build it: /develop admin departments crud
    - [x] Update shared validation and build hash router, satisfies AC-1, AC-4, AC-5
    - [x] Build Departments UI screen with mock state, satisfies AC-2, AC-9
    - [x] Implement Convex backend CRUD for Departments, satisfies AC-3, AC-8
    - [x] Wire Convex API to Departments screen, satisfies AC-2, AC-3
  - [x] Verify it: /check verify admin departments crud
  - [x] Test it: /test admin departments crud
- [x] 07 Levels Configuration Screen & Convex CRUD
  - [x] Design it (spec): [0001](../../docs/specs/admin/0001-admin-crud-pages/index.md)
  - [x] Build it: /develop admin levels crud
    - [x] Build Levels UI screen with mock state, satisfies AC-4, AC-9
    - [x] Implement Convex backend CRUD for Levels, satisfies AC-5, AC-8
    - [x] Wire Convex API to Levels screen, satisfies AC-4, AC-5
  - [x] Verify it: /check verify admin levels crud
  - [x] Test it: /test admin levels crud
- [x] 08 Lecturers Management Screen & Convex CRUD
  - [x] Design it (spec): [0001](../../docs/specs/admin/0001-admin-crud-pages/index.md)
  - [x] Build it: /develop admin lecturers crud
    - [x] Build Lecturers UI screen with mock state, satisfies AC-6, AC-9
    - [x] Implement Convex backend CRUD for Lecturers, satisfies AC-7, AC-8
    - [x] Wire Convex API to Lecturers screen, satisfies AC-6, AC-7
  - [x] Verify it: /check verify admin lecturers crud
  - [x] Test it: /test admin lecturers crud

### Phase 3 — Inventory & Availability Setup (Week 3)
- [x] 09 Lecturer Availability Matrix (Admins edit grid slots)
  - [x] Design it (spec): [0002](../../docs/specs/admin/0002-admin-inventory-pages/index.md)
  - [x] Build it: /develop admin availability matrix
    - [x] Build Availability UI screen with lecturer selector, satisfies AC-1
    - [x] Implement Convex backend toggles for Availability, satisfies AC-2
    - [x] Wire availability matrix to selected lecturer overrides, satisfies AC-1, AC-2
  - [x] Verify it: /check verify admin availability matrix
  - [x] Test it: /test admin availability matrix
- [x] 10 Classroom Inventory Setup (Room types, capacity, features)
  - [x] Design it (spec): [0002](../../docs/specs/admin/0002-admin-inventory-pages/index.md)
  - [x] Build it: /develop admin rooms setup
    - [x] Build Rooms UI screen with search and type filters, satisfies AC-3, AC-9
    - [x] Implement Convex backend CRUD for Rooms with unique names check, satisfies AC-3, AC-8
    - [x] Wire Convex API to Rooms screen, satisfies AC-3, AC-9
  - [x] Verify it: /check verify admin rooms setup
  - [x] Test it: /test admin rooms setup
- [x] 11 Time Slots Configuration (Add day-hour slots and slot codes)
  - [x] Design it (spec): [0002](../../docs/specs/admin/0002-admin-inventory-pages/index.md)
  - [x] Build it: /develop admin timeslots configuration
    - [x] Build Time Slots UI screen with single & batch generators, satisfies AC-4, AC-9
    - [x] Implement Convex backend CRUD for Time Slots with uniqueness checks, satisfies AC-4, AC-8
    - [x] Wire Convex API to Time Slots screen, satisfies AC-4, AC-9
  - [x] Verify it: /check verify admin timeslots configuration
  - [x] Test it: /test admin timeslots configuration
- [x] 12 Course Allocation Screen (Assign courses to levels/lecturers)
  - [x] Design it (spec): [0002](../../docs/specs/admin/0002-admin-inventory-pages/index.md)
  - [x] Build it: /develop admin course allocation
    - [x] Build Courses UI screen with search and department/level filters, satisfies AC-5, AC-9
    - [x] Implement Convex backend CRUD for Courses with unique codes check, satisfies AC-5, AC-8
    - [x] Wire Convex API to Courses screen with cascading form selectors, satisfies AC-5, AC-9
  - [x] Verify it: /check verify admin course allocation
  - [x] Test it: /test admin course allocation

### Phase 4: Validation and Scheduling Engine (Week 4)
- [/] 13 Validation Center Screen (Pre generation inventory audits)
  - [x] Design it (spec): [0003](../../docs/specs/admin/0003-validation-scheduling-engine/index.md)
  - [x] Build it: /develop admin validation center
    - [x] Create validation checklist card UI layout, satisfies AC-6
    - [x] Implement Convex backend API runValidation query, satisfies AC-1
    - [x] Wire validation audits to UI checklist state, satisfies AC-1, AC-6
  - [x] Verify it: /check verify admin validation center
  - [ ] Test it: /test admin validation center
- [/] 14 Core Scheduling Algorithm (Priority queue sorting and allocator)
  - [x] Design it (spec): [0003](../../docs/specs/admin/0003-validation-scheduling-engine/index.md)
  - [x] Build it: /develop core scheduling algorithm
    - [x] Implement priority queue sorting in scheduling package, satisfies AC-2
    - [x] Implement greedy allocator slot search in scheduling package, satisfies AC-3, AC-4
  - [x] Verify it: /check verify core scheduling algorithm
  - [ ] Test it: /test core scheduling algorithm
- [/] 15 Hard Constraints Clash Checker
  - [x] Design it (spec): [0003](../../docs/specs/admin/0003-validation-scheduling-engine/index.md)
  - [x] Build it: /develop hard constraints checker
    - [x] Implement clashes checker for lecturer, room, and level in scheduling package, satisfies AC-3
    - [x] Wire constraints checker to generator allocation loop, satisfies AC-3
  - [x] Verify it: /check verify hard constraints checker
  - [ ] Test it: /test hard constraints checker
- [/] 16 Conflict Resolver Module
  - [x] Design it (spec): [0003](../../docs/specs/admin/0003-validation-scheduling-engine/index.md)
  - [x] Build it: /develop conflict resolver module
    - [x] Implement backtracking search in resolver module of scheduling package, satisfies AC-5
    - [x] Add failed courses to unscheduled lists in allocator output, satisfies AC-5
  - [x] Verify it: /check verify conflict resolver module
  - [ ] Test it: /test conflict resolver module
- [/] 17 Generation Workspace (Stepped draft reviewer workspace UI)
  - [x] Design it (spec): [0003](../../docs/specs/admin/0003-validation-scheduling-engine/index.md)
  - [x] Build it: /develop admin generation workspace
    - [x] Create stepped wizard UI progress layout in admin page, satisfies AC-6
    - [x] Implement Convex mutations for draft CRUD and publishing, satisfies AC-6, AC-9
    - [x] Build interactive draft grid and reallocations sidebar drawer, satisfies AC-7, AC-8
  - [x] Verify it: /check verify admin generation workspace
  - [ ] Test it: /test admin generation workspace

### Phase 5 — Mobile App Portals (Week 5)
- [x] 18 Lecturer Dashboard Home Screen
- [x] 19 Lecturer Weekly & Day Timetable Calendar View
- [x] 20 Student Dashboard Home Screen
- [x] 21 Student Weekly & Day Timetable Calendar View
- [x] 22 Notices Board & Profile Settings

### Phase 6 — Print Preview & Production (Week 6)
- [x] 23 Timetable PDF Preview Grid Page (Mobile Student App)
- [x] 24 PDF Download Exporter Module
- [ ] 25 Integration Testing & Clashes Check Verification
- [ ] 26 Deploy Admin Web (Vercel) & Mobile EAS Build

---

## Decisions Made During Build

* **Monorepo Strategy**: Decided to locate the scheduling algorithm in a shared library `packages/scheduling` so that changes can be run serverless (Convex Actions) or client-side (Vite React sandbox for local mock tests).
* **Draft Workspace**: Scheduled draft timetables will exist as standalone collections with a status field (`draft`, `published`, `archived`) to prevent premature overwrite of students' views.
