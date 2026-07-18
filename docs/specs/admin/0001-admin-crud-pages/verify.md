# Verify: Admin CRUD Pages · spec 0001 · updated 2026-07-11
_Steps derived from spec 0001 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual
- [ ] Login to the admin portal and verify hash routing: clicking "Departments" updates URL to `#departments` and renders the Departments table. Clicking "Levels" loads `#levels` and Clicking "Lecturers" loads `#lecturers` → AC-1
- [ ] On Departments screen:
  - [ ] Renders data table displaying Name, Code, HOD, and edit/delete icon actions → AC-2
  - [ ] Tap "+ Add Department" → modal overlay form displays with input fields for Name, Code, and HOD → AC-2, AC-9
  - [ ] Fill form (Name: "Computer Science", Code: "CS", HOD: "Dr. John Doe"), tap submit → dialog closes, row appears in table → AC-2
  - [ ] Tap "+ Add Department" again, enter Code "cs" or "CS", tap submit → form displays "Department with code CS already exists" error alert → AC-3
  - [ ] Tap edit icon on department row → modal form displays with values populated. Modify HOD to "Dr. Jane Smith", tap submit → table updates → AC-2
  - [ ] Type "Computer" in search bar → table filters to show matching department only → AC-2
- [ ] On Levels screen:
  - [ ] Renders data table showing Level Name, Associated Department, and edit/delete actions → AC-4
  - [ ] Tap "+ Add Level" → modal overlay form displays with dropdown selectors for Department and Level Name ("ND I", "ND II", "HND I", "HND II") → AC-4, AC-9
  - [ ] Select department "Computer Science" and Level Name "ND I", tap submit → row appears in table → AC-4
  - [ ] Tap "+ Add Level" again, select same department and Level Name "ND I", tap submit → form displays validation error alert → AC-5
  - [ ] Tap edit icon on levels row, change level name to "ND II", tap submit → table updates → AC-4
- [ ] On Lecturers screen:
  - [ ] Renders table displaying Name, Department, Email, Status, and actions → AC-6
  - [ ] Status column displays active lecturer status as a green status pill ("Active") or gray status pill ("Inactive") → AC-9
  - [ ] Tap "+ Add Lecturer" → modal overlay form displays with input fields for Name, Email, Phone, and dropdown select for Department and Status → AC-6, AC-9
  - [ ] Fill form, tap submit → lecturer is created and row displays in table → AC-6
  - [ ] Tap "+ Add Lecturer" again, enter the same email, tap submit → form displays "Lecturer with email already exists" validation alert → AC-7
  - [ ] Select a department in the "Filter by Dept" dropdown → table filters to show lecturers of that department only → AC-6
  - [ ] Type lecturer name in the search bar → table filters to match → AC-6

## Commands
- [ ] `npm run dev` in apps/admin and `npx convex dev` → services start and sync cleanly → AC-1 through AC-9
- [ ] `npx tsc --noEmit` in apps/admin → compiles with zero errors → AC-1 through AC-9

## Acceptance criteria coverage
- AC-1 … covered by step 1 (hash routing)
- AC-2 … covered by departments screen checks
- AC-3 … covered by departments code uniqueness checks
- AC-4 … covered by levels screen checks
- AC-5 … covered by levels uniqueness checks
- AC-6 … covered by lecturers screen checks
- AC-7 … covered by lecturers email validation/uniqueness checks
- AC-8 … verified on backend database functions
- AC-9 … covered by dashboard, status badges, delete buttons, and dialog layout styling
