# 0001. Admin CRUD Pages

**Date**: 2026-07-11
**Status**: Accepted

## Summary

This specification defines the implementation details for three administrative sections in the admin portal: Departments, Levels, and Lecturers. It covers the creation of Convex backend mutations and queries, validation schema updates, a lightweight hash based router, and responsive table layouts with form modals. All data mutations will be restricted to users with the administrator role.

## Context

The admin application is currently a static dashboard layout with dead links in the sidebar. To make the academic setup functional, we need to create screens to configure the core academic resources: departments, levels, and lecturers. The database tables for these resources are already defined in schema.ts, but the backend operations and frontend screens do not exist. We need to implement clean data tables matching the mockup, validation rules to prevent collisions, modal forms for adding and editing resources, and role validation checks.

## Requirements

**User stories**:
- As an Administrator, I want to manage academic departments (view, search, add, edit, and delete them) so that I can define the structure of the school.
- As an Administrator, I want to manage academic levels (view, add, edit, and delete levels for each department) so that I can configure the student levels.
- As an Administrator, I want to manage lecturers (view, search, filter by department, add, edit, and delete them) so that I can organize the faculty.
- As an Administrator, I want the backend mutations and queries to verify my role is "admin" so that unauthorized users cannot alter academic settings.

**Acceptance criteria**:
- **AC-1**: A lightweight hash based router tracks window.location.hash to swap between Dashboard, Departments, Levels, and Lecturers screens.
- **AC-2**: The Departments page renders a data table displaying Name, Code, and HOD for each department, with edit/delete actions, search bar, and modal overlay forms to add/edit.
- **AC-3**: Create and edit mutations for Departments enforce unique department codes (case insensitive) and return an error if a duplicate code is entered.
- **AC-4**: The Levels page renders a data table displaying Level Name and associated Department, with a modal form displaying a dropdown select for Level Name and Department.
- **AC-5**: Create and edit mutations for Levels block duplicate level names within the same department.
- **AC-6**: The Lecturers page renders a data table displaying Lecturer Name, Department, Email, Status, and actions, with a department filter dropdown and search bar.
- **AC-7**: Create and edit mutations for Lecturers enforce unique email addresses and basic format validations (non empty name, valid email format).
- **AC-8**: All mutations and queries verify that the session token corresponds to a user with the `"admin"` role, returning an error on violation.
- **AC-9**: UI styling aligns with the Admin Portal.png dashboard mockup (dark sidebar, light main background, Poppins typography, success green active status pill, and red delete buttons).

## Options Considered

### Option 1: Hash Based Routing and Modal Forms (Chosen)

A simple hash based router listens to hashchange events in App.tsx and mounts the selected page. Overlay modals are used for form inputs, which keeps the table views clean. The Convex queries resolve department name joins on the backend to simplify the frontend display.

**Pros**:
- Zero extra dependencies are added to the bundle.
- Exact match to mockup layout.
- Simple, self contained routing state.

**Cons**:
- Hash routing does not support nested route layouts easily.

### Option 2: Full React Router and Drawer Panels

Use React Router DOM for browser history routing and slide out drawer panels from the right for forms.

**Pros**:
- Better standard browser history handling.

**Cons**:
- Drawer panels are more complex to implement responsively and diverge from the mockup layout.

## Decision

**Chosen option**: Option 1: Hash Based Routing and Modal Forms

We will implement a custom hash based router in App.tsx and use modal overlay dialogs for CRUD inputs.

## Rationale

This approach matches the design mockups in Admin Portal.png and satisfies the project design rules. Hash routing keeps the router implementation lightweight and avoids introducing third party routing overhead. Modal dialogs provide a clean, focused user experience for adding and editing data without cluttering the screen.

## Feature Design

**Data model sketch**:
Refer to `convex/schema.ts` for exact types:
- `departments`: `name` (required string), `code` (required string), `hod` (optional string). Index: code.
- `levels`: `departmentId` (required ID reference), `levelName` (ND I, ND II, HND I, HND II). Index: departmentId.
- `lecturers`: `name` (required string), `email` (required string), `phone` (optional string), `departmentId` (required ID reference), `status` (Active, Inactive). Index: email, departmentId.

**API surface**:
Convex endpoints are named as follows:
- `api.departments.list` (query)
- `api.departments.create` (mutation)
- `api.departments.update` (mutation)
- `api.departments.remove` (mutation)
- `api.levels.list` (query, returns levels joined with department name)
- `api.levels.create` (mutation)
- `api.levels.update` (mutation)
- `api.levels.remove` (mutation)
- `api.lecturers.list` (query, returns lecturers joined with department name)
- `api.lecturers.create` (mutation)
- `api.lecturers.update` (mutation)
- `api.lecturers.remove` (mutation)

**Key invariants**:
- Department codes must be unique (case insensitive).
- Lecturer emails must be unique.
- Levels must be unique within a department.

**Security model**:
- Every Convex function receives a token. It queries `sessions` to find the `userId`, fetches the user from the `users` table, and verifies `role === "admin"`. If not, it throws a Forbidden error.

**Critical test scenarios**:
- Happy Path (Departments): Create a department, check that it appears in the list table, edit its name, and delete it. Verifies **AC-2**, **AC-3**.
- Duplicate Code Case (Departments): Attempt to create a department with an existing code, expect a conflict error. Verifies **AC-3**.
- Duplicate Level Case (Levels): Attempt to create the same level name under the same department twice, expect a validation block. Verifies **AC-5**.
- Unauthorized access: Attempt to query `api.departments.list` with an invalid token or a student token, expect a Forbidden error. Verifies **AC-8**.

## Build Plan

1. **Shared Zod schema configuration**: Update `packages/validation/index.ts` to add the `LevelSchema` definition. Satisfies **AC-4**, **AC-5**.
2. **Setup hash router in App.tsx**: Modify `apps/admin/src/App.tsx` to handle hash based page loading and import placeholder components for Departments, Levels, and Lecturers. Satisfies **AC-1**, **AC-9**.
3. **Build Departments UI page**: Create `apps/admin/src/pages/Departments.tsx` with list table, search bar, and add/edit modals using mock state. Satisfies **AC-2**, **AC-9**.
4. **Build Levels UI page**: Create `apps/admin/src/pages/Levels.tsx` with department select list, search bar, and add/edit modals using mock state. Satisfies **AC-4**, **AC-9**.
5. **Build Lecturers UI page**: Create `apps/admin/src/pages/Lecturers.tsx` with department filter dropdown, search bar, and add/edit modals using mock state. Satisfies **AC-6**, **AC-9**.
6. **Implement Convex backend CRUD for Departments**: Create `convex/departments.ts` with queries and mutations enforcing token/role checks and code uniqueness. Satisfies **AC-3**, **AC-8**.
7. **Implement Convex backend CRUD for Levels**: Create `convex/levels.ts` with queries (performing department joins) and mutations enforcing token/role checks and level uniqueness. Satisfies **AC-5**, **AC-8**.
8. **Implement Convex backend CRUD for Lecturers**: Create `convex/lecturers.ts` with queries (joining department details) and mutations enforcing token/role checks and email uniqueness. Satisfies **AC-7**, **AC-8**.
9. **Wire Convex APIs to UI screens**: Replace local mock data in `Departments.tsx`, `Levels.tsx`, and `Lecturers.tsx` with live Convex hooks. Satisfies **AC-2**, **AC-3**, **AC-4**, **AC-5**, **AC-6**, **AC-7**.

## Consequences

**Positive**:
- Direct alignment with layout mockup designs.
- Reuses shared validation library.
- Restricts backend actions to admin role.

**Negative / tradeoffs**:
- Navigation relies on location hashes which are not standard path routes.

## Migration plan

**Strategy**: no migration needed (UI changes and backend CRUD addition only, standard schema definitions are already live in schema.ts)

_Drafted by /architect from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
