# 0003. Validation and Scheduling Engine

**Date**: 2026-07-11
**Status**: In Progress

## Summary
This specification defines the architecture and design of the pre generation validation center and the core scheduling engine. The scheduling engine uses a pure TypeScript priority allocator with backtracking to assign courses to classroom and time slot pairs. A stepped wizard interface in the admin portal guides users through validation checks, draft generation, manual grid reallocations, and final publication.

## Structure
- [Rationale](rationale.md) pointers and context details

## Requirements

**User stories**:
- As an administrator, I want to run pre generation validation checks so that I can resolve missing data errors before running the scheduler.
- As an administrator, I want to automatically generate a clash free timetable draft using resource availability.
- As an administrator, I want to manually reallocate courses in an interactive grid and publish the draft once it is complete.

**Acceptance criteria**:
- **AC-1**: Pre generation validation runs checks on data inventory and flags blocking errors (courses missing lecturers, rooms with 0 capacity) and non blocking warnings (unused rooms, lecturers with 0 hours allocated).
- **AC-2**: Generator sorts courses in a priority queue (credits descending first, then practical lab courses).
- **AC-3**: Allocator assigns courses to rooms and slots without clashing on lecturer, classroom, or level.
- **AC-4**: Allocator respects lecturer availability slots, skipping slots marked unavailable.
- **AC-5**: Resolver uses backtracking search up to 5 steps for clashed courses, placing remaining failed courses on an unscheduled list.
- **AC-6**: Wizard UI steps admin through Validate, Generate (telemetry progress bar), Review (grid editor + side drawer), and Publish states.
- **AC-7**: Grid editor displays schedules by day and slot, with interactive side drawer of unscheduled courses to place.
- **AC-8**: Grid cell click shows valid slots for a course and allows manual overrides.
- **AC-9**: Publish commits draft to published run status, making entries visible to mobile apps.

## Decision
**Chosen option**: Option 1: Pure TypeScript Engine with Backtracking and Wizard UI (as detailed in rationale.md).

## Rationale
Detailed options and technical tradeoffs are documented in [rationale.md](rationale.md).

## Feature design

**Data model sketch**:
The scheduling data is stored across two primary tables:

`timetables`:
- `_id`: id (unique timetable run identifier)
- `version`: string (e.g. Version 1)
- `session`: string (e.g. 2023/2024)
- `semester`: "First" | "Second"
- `generatedBy`: user id (reference to the admin who generated it)
- `generatedAt`: number (timestamp in milliseconds)
- `status`: "draft" | "published" | "archived"
- `statistics`: object containing:
  - `totalCourses`: number
  - `scheduledCourses`: number
  - `unscheduledCourses`: number
  - `conflictsResolved`: number
  - `roomsUsed`: number

`timetableEntries`:
- `_id`: id
- `timetableId`: timetable id (FK to timetables)
- `courseId`: course id (FK to courses)
- `roomId`: room id (FK to rooms)
- `lecturerId`: lecturer id (FK to lecturers)
- `levelId`: level id (FK to levels)
- `departmentId`: department id (FK to departments)
- `timeSlotId`: time slot id (FK to timeSlots)

**State transitions**:
Timetable Run Lifecycle:
`draft` → `published` → `archived`
- `draft`: Created during validation and generation. Editable by admins, invisible to other roles.
- `published`: Timetable is locked and active. Read only for all roles, visible to mobile apps.
- `archived`: Historical record. Read only, replaced by a newer version.

**API surface**:
| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `api.timetables.getDraft` | Query | token: string | draft timetable object | admin | 401 unauthenticated |
| `api.timetables.createDraft` | Mutation | token: string, session: string, semester: string | timetable id | admin | 401 unauthenticated, 400 validation |
| `api.timetables.runValidation` | Query | token: string | errors: string[], warnings: string[] | admin | 401 unauthenticated |
| `api.timetables.generate` | Mutation | token: string, timetableId: id | success: boolean, stats: object | admin | 401 unauthenticated, 404 not found |
| `api.timetables.updateEntry` | Mutation | token: string, entryId: id, roomId: id, timeSlotId: id | success: boolean | admin | 401 unauthenticated, 409 clash |
| `api.timetables.publish` | Mutation | token: string, timetableId: id | success: boolean | admin | 401 unauthenticated |
| `api.timetables.listPublished` | Query | token: string | array of timetables | admin | 401 unauthenticated |

**Key invariants**:
- **No Lecturer Overlap**: No two entries can share the same `lecturerId` and `timeSlotId` within a timetable run.
- **No Room Overlap**: No two entries can share the same `roomId` and `timeSlotId` within a timetable run.
- **No Level Overlap**: No two entries can share the same `levelId` and `timeSlotId` within a timetable run.
- **Valid Capacity**: Room capacity must meet or exceed the student capacity of the level assigned.

**Security model**:
- Validation audits, draft generation, manual modifications, and publication are restricted to admin users (verified on backend).
- Users (lecturers and students) have read access to published timetables only.

**Configuration required**: none

**Critical test scenarios**:
- **Happy Path**: Admin runs validation center audits, generates a draft schedule, resolves a conflict using the manual grid editor, and publishes the draft → verifies **AC-6**, **AC-7**, **AC-9**
- **Conflict Reallocation**: Admin manually attempts to reallocate a course to a slot that has an active lecturer clash → backend rejects and returns a 409 error → verifies **AC-3**, **AC-8**
- **Validation Failure**: Admin attempts to generate a draft with setup errors (e.g. courses missing lecturers) → validation fails, blocking generation → verifies **AC-1**

## Build plan
1. Implement pre generation validator `validateAcademicSetup` in `packages/scheduling/validate.ts` (supports blocking errors and non blocking warnings) → satisfies **AC-1**
2. Update scheduling engine `generateTimetableDraft` in `packages/scheduling/generator.ts` (implements priority sorting and allocator logic) → satisfies **AC-2**, **AC-3**, **AC-4**
3. Implement backtracking resolver `findAlternativeSlot` in `packages/scheduling/resolver.ts` to handle clashing allocations → satisfies **AC-5**
4. Define Convex schema entries and backend API routes in `convex/timetables.ts` (draft CRUD, entry edits, publication) → satisfies **AC-6**, **AC-8**, **AC-9**
5. Create Validation Center Screen in `apps/admin/src/pages/Validation.tsx` showing pre generation checklists → satisfies **AC-6**
6. Create Generation Workspace Screen in `apps/admin/src/pages/Workspace.tsx` containing progress telemetry and draft grid editor → satisfies **AC-6**, **AC-7**
7. Integrate interactive drawer in Workspace page for placing unscheduled courses onto clash free grid cells → satisfies **AC-7**, **AC-8**
8. Wire navigation routes in `App.tsx` for Validation Center and Workspace pages → satisfies **AC-6**

## Consequences
**Positive**:
- Saves administrators hours of manual planning.
- Guarantees schedules respect hard constraints.
- Allows flexibility with manual post generation overrides.

**Negative / tradeoffs**:
- Backtracking depth must be limited to prevent Convex serverless action timeout.
- Large timetables require in memory copying before allocator executes.

**Neutral**:
- Draft runs require explicit generation triggers.
- Published runs lock version histories.

## Follow-up
- Validate allocator performance scale under high course volumes.
