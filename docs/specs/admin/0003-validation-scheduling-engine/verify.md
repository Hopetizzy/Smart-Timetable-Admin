# Verify: Validation and Scheduling Engine · spec 0003

## UI / manual
- [ ] Login to the admin portal and navigate to the Validation Center screen → AC-6
- [ ] Verify that the pre generation checks checklist renders and automatically displays blocking errors (e.g. courses missing lecturers, rooms with 0 capacity) and non blocking warnings (e.g. unused classrooms) → AC-1
- [ ] Ensure the main action button is disabled when blocking errors exist, displaying a warning message → AC-1
- [ ] Resolve setup errors and verify the Validation Center screen displays green pass checks for all categories, enabling the CTA button to proceed → AC-1, AC-6
- [ ] Click "Proceed to Workspace" to open the Generation Workspace stepped wizard → AC-6
- [ ] Click "Generate Draft Timetable" → verify progress bar animation is displayed alongside live telemetry stats (courses scheduled, remaining count, conflicts resolved) → AC-6, AC-7
- [ ] On completion, verify the interactive draft grid loads, displaying courses by day and time slots, sorted by priority (practicals and high credit units first) → AC-2, AC-3, AC-4, AC-7
- [ ] Locate the "Unscheduled Courses" side drawer, select a course, and check that valid clash free cell slots are highlighted green on the grid → AC-5, AC-7, AC-8
- [ ] Click a highlighted grid cell to manually place the course, verifying it is saved and disappears from the unscheduled list → AC-8
- [ ] Verify that trying to force place a course on a conflicted room/slot triggers a clash warning popup and is rejected by the database → AC-3, AC-8
- [ ] Click "Publish Timetable" → verify the wizard locks inputs, changes draft status to published, and makes entries readable on mobile dashboards → AC-9

## Commands
- [ ] `npm run dev` and `npx convex dev` → backend functions compile and sync cleanly without errors
- [ ] `npx tsc --noEmit` in apps/admin → compiles with zero errors

## Core Engine
- [ ] Verify that generator sorts practical lab courses and high credit units first in the priority queue → AC-2
- [ ] Verify that allocator places entries clash free on lecturer, room, and student levels → AC-3, AC-4
- [ ] Verify that backtracking resolver successfully reallocates clashing courses up to 5 levels deep → AC-5
