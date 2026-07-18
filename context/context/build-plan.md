# Build Plan

## Core Principle

Full page UI built with mock data first — verified visually to match the delivered designs (`Admin Portal.png`, `Lecturer App.png`, `Student App.png`) before any backend code is wired. Then, the database queries and mutations are wired step-by-step. Every page must be fully visual and interactive before moving to the next.

---

## Phase 1 — Monorepo & Auth Setup (Week 1)

### 01 Monorepo & App Scaffolding
Set up the workspace configurations.
* **Workspace Config**: Scaffolds `apps/admin`, `apps/mobile`, `packages/types`, `packages/validation`, `packages/constants`, `packages/utils`, and `packages/scheduling`.
* **Vite React 19 Setup**: Scaffolds the admin web project. Configures Tailwind CSS v4 and imports Google Font: Poppins.
* **Expo App Setup**: Scaffolds the mobile project using Expo Router and NativeWind.
* **Convex Backend Init**: Links the project to Convex. Writes a boilerplate `schema.ts`.

### 02 Authentication Flow
Secure access based on Roles (`Admin`, `Lecturer`, `Student`).
* **Web Admin Login Screen**: Form using Poppins typography containing: logo, email input, password input, and submit button.
* **Mobile Login Screen**: Forms with numeric matriculation inputs (Student) or email/staff id inputs (Lecturer).
* **Convex Auth Integration**: Standard session checks. On callback, routes the user based on role:
  * Admin Role $\rightarrow$ Admin Dashboard (Web)
  * Lecturer Role $\rightarrow$ Lecturer App (Mobile)
  * Student Role $\rightarrow$ Student App (Mobile)

---

## Phase 2 — Academic Core Setup (Week 2)

### 03 Departments Management
Admin UI and database sync for departments.
* **UI Screen**: Layout with search bar, "Add Department" button, and data table displaying: Name, Code, HOD, and Actions (Edit/Delete).
* **Database Wiring**: Convex queries and mutations (`create`, `update`, `delete`, `list`). Ensures uniqueness on department code and name.

### 04 Levels Configuration
Manage academic progression stages under departments.
* **UI Screen**: Grid listing standard levels: ND I, ND II, HND I, HND II categorized by department.
* **Database Wiring**: Cascading schemas. Deleting a department alerts user if associated levels exist.

---

## Phase 3 — Inventory & Availability (Week 3)

### 05 Lecturer Records & Availability Matrices
Define lecturer contacts and when they are available to teach.
* **UI Screen**: Lecturers table featuring name, email, status (Active/Inactive), and department filters. Includes a modal displaying a grid of days (Mon-Fri) and slot codes where the admin toggles lecturer availability.
* **Database Wiring**: Mutations for managing contact cards and a table `availability` storing relational lecturer-time-slot matrices.

### 06 Classroom Inventory
Manage venue capacity.
* **UI Screen**: Room card grid displaying classroom profiles (Name, Type [Lecture Hall, Lab], Capacity, features [Projector, AC, Whiteboard, Fan], and status [Available, Maintenance]).
* **Database Wiring**: Validation checks ensuring room capacity is greater than 0.

### 07 Time Slots Definition
Configure day-hour periods.
* **UI Screen**: List showing standard slots: Day, Start Time, End Time, and unique Slot Code (M1, M2... Friday).
* **Database Wiring**: Block overlays preventing overlapping time bounds in the slot configuration.

---

## Phase 4 — Validation & Scheduling Engine (Week 4)

### 08 Validation Center
A checklist audit ensuring all setup constraints are green before running the engine.
* **UI Screen**: Checking system integrity (Passed vs Warnings vs Errors). Displays warning alerts like "3 Courses missing lecturers" or "5 Lecturers missing availability".
* **Logic**: Validation check script (`validate.ts`) that runs query tests on resource collections.

### 09 Scheduling Generator & Conflict Resolver
The algorithm that sorts academic priorities and builds the schedule draft.
* **Algorithm Logic**:
  * Prioritizes: Laboratory sessions and practicals first, then large classes, then high-unit courses.
  * Allocation: Iterates through courses, matches room capacity/type, checks lecturer availability, and finds free slots.
  * Hard Constraints: Rejects allocation if lecturer, room, or level is busy.
  * Conflict Backtracking: If blocked, checks adjacent time slots and alternative days.
* **Draft 리뷰 (Review Workspace)**: A stepped wizard UI: Create Draft $\rightarrow$ Run pre-checks $\rightarrow$ Auto-generate $\rightarrow$ Grid Review (Color-coded cards for Lectures, Labs, and Tutorials) $\rightarrow$ Publish.

---

## Phase 5 — Mobile Portals (Week 5)

### 10 Lecturer Workspace (Mobile App)
Tailored schedules and class registries for lecturers.
* **Home Screen**: Greeting card, date panel, statistics overview (Today's Classes, Weekly Total, Enrolled Students), and "Next Class" highlight box.
* **Timetable Screen**: Week view calendar grid and Day View schedule stack.
* **Class Roster**: "My Classes" screen showing course details and a student list exporter showing student names and matric numbers.

### 11 Student Workspace (Mobile App)
Timetable access and examination schedules.
* **Home Screen**: Daniel's greeting card, next class prompt, and quick access buttons.
* **Exams Screen**: Examination timetable listing exam halls and dates.
* **Notices Card**: General and department board alerts.
* **PDF Exporter**: A A4-styled print preview showing the student's timetable with a one-tap download button.

---

## Phase 6 — PDF Export & Production Deploy (Week 6)

### 12 Print Layout Generator
Generates clean PDF sheets of schedules.
* **Logic**: Uses `@react-pdf/renderer` or native print templates to output A4-styled grids of timetables for administrative archiving.

### 13 Deployment Pipeline
Move all codebases to live services.
* **Admin Web**: Deployed on Vercel.
* **Convex Backend**: Live on Convex Cloud production workspace.
* **Mobile App**: Bundled via Expo Application Services (EAS) to standalone Android APKs and iOS test builds.
