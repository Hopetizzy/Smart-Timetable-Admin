# Verify: Admin Inventory and Availability Pages · spec 0002 · updated 2026-07-11
_Steps derived from spec 0002 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual
- [ ] Login to the admin portal and verify routing: clicking Rooms navigates to `#rooms`, Time Slots to `#timeslots`, Courses to `#courses`, and Availability Matrix to `#availability` → AC-1, AC-3, AC-4, AC-5
- [ ] On Rooms screen:
  - [ ] Renders data table displaying Name, Type, Capacity, Features list, Status, and actions → AC-3, AC-9
  - [ ] Tap "+ Add Room" → modal overlay form displays with Name input, Type dropdown, Capacity numeric input, Features text, and Status dropdown → AC-3, AC-9
  - [ ] Fill form (Name: "CS Lab 1", Type: "Laboratory", Capacity: 40, Features: "Projector, AC", Status: "Available"), tap submit → dialog closes, row appears in table → AC-3
  - [ ] Tap "+ Add Room" again, enter same Name "CS Lab 1", tap submit → form displays validation error alert → AC-8
  - [ ] Tap edit icon on room row → modify capacity to 45, tap submit → table updates → AC-3
  - [ ] Type "CS Lab" in search bar → table filters to show matching room → AC-3
- [ ] On Time Slots screen:
  - [ ] Renders data table showing Day of Week, Start Time, End Time, Slot Code, and actions → AC-4, AC-9
  - [ ] Tap "+ Add Time Slot" → modal overlay form displays with Day, Start Time, End Time, and Slot Code inputs → AC-4, AC-9
  - [ ] Fill form, tap submit → slot is created and row appears in table → AC-4
  - [ ] Tap "+ Add Time Slot" again, enter the same Slot Code, tap submit → form displays uniqueness error alert → AC-8
  - [ ] Tap "Batch Add Day" → modal form displays. Select "Tuesday", tap "Generate Slots" → dialog closes, 5 standard slots (T1 to T5) appear in table → AC-4
- [ ] On Courses screen:
  - [ ] Renders table displaying Course Code, Course Title, Department, Level, Semester, Credit, Lecturer, and actions → AC-5, AC-9
  - [ ] Tap "+ Add Course" → modal form displays with cascading dropdown selectors → AC-5, AC-9
  - [ ] Select Department "Computer Science" → verify Level selector only shows levels of CS, and Lecturer selector only shows lecturers of CS → AC-5
  - [ ] Fill code, title, select level and lecturer, tap submit → course is created and row appears in table → AC-5
- [ ] On Lecturer Availability screen:
  - [ ] Renders lecturer selector dropdown at top → AC-1
  - [ ] Selecting a lecturer loads their availability grid of days and time slots below → AC-1
  - [ ] Click on a slot card (e.g. Monday, M1) → verify indicator color toggles (green for available, gray for unavailable) and commits instantly to database → AC-1, AC-2

## Commands
- [ ] `npm run dev` in apps/admin and `npx convex dev` → services start and sync cleanly
- [ ] `npx tsc --noEmit` in apps/admin → compiles with zero errors

## Published run view verification (updated 2026-07-18)
* [ ] Log in as admin, navigate to Published Runs, click "View Grid" on a run, verify that the page transitions to the Workspace page showing that specific timetable grid setup


## Acceptance criteria coverage
- AC-1 … covered by lecturer availability matrix editor
- AC-2 … covered by database availability override checks
- AC-3 … covered by rooms setup screen checks
- AC-4 … covered by time slots configuration checks
- AC-5 … covered by course allocation screen checks
- AC-8 … verified on backend database functions
- AC-9 … covered by dashboard grids, status pills, delete buttons, and dialog layout styling
