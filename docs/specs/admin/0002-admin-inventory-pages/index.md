# 0002. Admin Inventory and Availability Pages

**Date**: 2026-07-11
**Status**: Accepted

## Summary
Design specifications for the remaining inventory and availability pages under Phase 3:
1. **Classrooms / Rooms**: Set up rooms, capacity, and features.
2. **Time Slots**: Manage the day, hours, and codes of time slots.
3. **Course Allocation**: Assign courses to departments, levels, and lecturers.
4. **Lecturer Availability Matrix**: Toggle day/hour availability slots for lecturers.

---

## User Review Required

> [!IMPORTANT]
> - Every Convex backend mutation checks admin privileges using session tokens (role validation check).
> - Course allocations enforce cascading dropdown options to prevent mismatching departments, levels, and lecturers.
> - Clicking a cell on the availability grid immediately commits the toggle to the database to ensure rapid edits.

---

## Proposed Changes

### Database Mutations & Queries (Convex Backend)

#### [NEW] [rooms.ts](file:///c:/Users/HP/Documents/TIMETABLE_APP/convex/rooms.ts)
Backend CRUD endpoints:
- `list`: Returns all rooms in the system sorted by name.
- `create`: Inserts a room after verifying room name uniqueness (case insensitive).
- `update`: Updates capacity, room type, features, status, or name.
- `remove`: Deletes a room if it is not allocated to any active timetables.

#### [NEW] [timeSlots.ts](file:///c:/Users/HP/Documents/TIMETABLE_APP/convex/timeSlots.ts)
Backend CRUD endpoints:
- `list`: Returns all slots sorted by day and start time.
- `create`: Inserts a time slot after verifying slot code uniqueness (case insensitive).
- `update`: Modifies day, hours, or code.
- `remove`: Deletes a slot.

#### [NEW] [courses.ts](file:///c:/Users/HP/Documents/TIMETABLE_APP/convex/courses.ts)
Backend CRUD endpoints:
- `list`: Joins level, department, and lecturer records to return rich metadata (department name, level name, lecturer name).
- `create`: Inserts a course after verifying course code uniqueness (case insensitive).
- `update`: Modifies course details.
- `remove`: Deletes a course.

#### [NEW] [availability.ts](file:///c:/Users/HP/Documents/TIMETABLE_APP/convex/availability.ts)
Availability grid endpoints:
- `list`: Returns all availability overrides for a given lecturer.
- `toggle`: Upserts or updates the availability boolean of a lecturer for a specific time slot.

---

### Admin Portal Pages (Vite Frontend)

#### [MODIFY] [App.tsx](file:///c:/Users/HP/Documents/TIMETABLE_APP/apps/admin/src/App.tsx)
- Integrate hash links for `#rooms`, `#time-slots`, `#courses`, and `#availability` in the sidebar and router switch.

#### [NEW] [Rooms.tsx](file:///c:/Users/HP/Documents/TIMETABLE_APP/apps/admin/src/pages/Rooms.tsx)
- UI directory showing rooms. Includes name, type (Lecture Hall, Laboratory), capacity, comma separated features, and status.
- Dialog modals for "+ Add Room" and "Edit Room".

#### [NEW] [TimeSlots.tsx](file:///c:/Users/HP/Documents/TIMETABLE_APP/apps/admin/src/pages/TimeSlots.tsx)
- UI directory showing time slots. Shows Day, Start Time, End Time, and Slot Code.
- Form overlay dialogs for "+ Add Time Slot". Includes "+ Add Slots for Other Days" helper list.

#### [NEW] [Courses.tsx](file:///c:/Users/HP/Documents/TIMETABLE_APP/apps/admin/src/pages/Courses.tsx)
- UI page showing course allocations. Search by code or title. Filter by department and level.
- Modal dialog overlay for course creation. Selectors for department, level, and lecturer use cascading filters to prevent mismatching resources.

#### [NEW] [Availability.tsx](file:///c:/Users/HP/Documents/TIMETABLE_APP/apps/admin/src/pages/Availability.tsx)
- Availability matrix editor. Displays a lecturer selector dropdown at the top.
- Renders a grid showing Days (Monday to Friday as rows) and Time Slots (configured slots as columns).
- Clicking a cell toggles availability (Active checkmark is green, disabled is gray).

---

## Verification Plan

### Automated Tests
- Type checks are run to ensure zero build compiler errors:
  - `npx tsc --noEmit` in `apps/admin`

### Manual Verification
- **Rooms**: Add room "CS Lab 1", add another room with name "CS Lab 1" to verify uniqueness warning, filter by type.
- **Time Slots**: Add slot "Monday, 08:00 AM, 09:30 AM, M1", test edit.
- **Courses**: Add course "CSC 206", select department "Computer Science", verify level list only shows CS levels, verify lecturer list only shows CS lecturers.
- **Lecturer Availability**: Select a lecturer, click "Monday, M1" to disable it, verify database updates.
