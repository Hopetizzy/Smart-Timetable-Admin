# Code Standards

## Engineering Mindset

On Project STSMS, we operate as senior system architects. This means:
* **Think Before Writing**: Understand how data relationships flow between Convex serverless documents and the twin applications (React Admin Web and Expo Mobile App) before writing code.
* **Scope is Sacred**: Stick strictly to the features defined in the SRS and mockups. Avoid adding features like live messenger systems, notifications, or manual file uploads unless explicitly requested.
* **Type Safety is Paramount**: No assertions or `any` fallback. Write clear interfaces inside `packages/types` so that Web and Mobile speak the exact same language.

---

## Folder & Naming Standards

### Naming Conventions:
* **React Components**: `PascalCase` (e.g., `ValidationCard.tsx`, `AvailabilityGrid.tsx`)
* **Functions & Handlers**: `camelCase` (e.g., `generateTimetable()`, `useAuth()`)
* **Constants**: `UPPER_SNAKE_CASE` (e.g., `MAX_CLASS_HOURS`, `WEEK_DAYS`)
* **Files**: `kebab-case.ts` (e.g., `use-timetable.ts`, `validate-matrix.ts`)
* **Convex Endpoints**: `camelCase` files under `/convex` (e.g., `departments.ts`, `availability.ts`)
* **Index exports**: Use index files only for package entries (e.g., `packages/types/index.ts`) to avoid circular dependencies.

---

## TypeScript Guidelines

* **Strict Mode**: `strict: true` must be enabled across all apps and packages.
* **No `any`**: If a type is unknown, use `unknown` and perform explicit runtime type narrowing.
* **Avoid assertions**: Only use `as SomeType` if there is no other way, and document the reasoning.
* **Zod Schemas**: Declare all validation schemas in `packages/validation/` to ensure validation rules are shared verbatim between forms in the Admin Client and endpoints on the Convex backend.

---

## Convex Conventions

* **Serverless Functions**: Keep Convex queries and mutations fast. Avoid executing long-running scheduling loops directly inside transactional mutations; run them inside Convex actions, then save the output using mutations.
* **Role Verification**: Validate the user session in every endpoint:
  ```typescript
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new ConvexError("Unauthenticated user");
  const user = await ctx.db.get(identity.subject);
  if (user.role !== "admin") throw new ConvexError("Unauthorized access");
  ```
* **Index Optimization**: Explicitly declare database indexes in `convex/schema.ts` for fields frequently queried (e.g., query `timetableEntries` by `timetableId`, `lecturerId`, or `levelId`).

---

## Component Layout Rules

### Web Admin (React 19 + Vite):
* Default components to modular functional exports.
* Do not call fetch directly; rely on Convex reactive queries (`useQuery`) and mutations (`useMutation`).
* styling must use Tailwind v4 CSS variables defined in `ui-tokens.md` rather than custom arbitrary Tailwind colors.

### Mobile App (Expo + React Native):
* Styling must use **NativeWind** utilities mapping directly to the shared design tokens.
* Bottom navigation tabs must match: Home, Timetable, Notices, Profile.
* state management is kept in lightweight **Zustand** stores for fast client-side responsiveness.

---

## Error Handling

* **Human Readable Alerts**: Never expose raw system error objects to the user. Intercept exceptions and display friendly localized alerts using Toast popups.
* **Fallback Statuses**: If the scheduling engine cannot allocate a course, do not crash the generation run. Instead, capture the failure, append it to an `unscheduledCourses` array, and present it clearly to the administrator in the workspace.
* **Webhooks**: Expose secure HTTP endpoints via `convex/http.ts` for actions like PDF print processing, ensuring proper token validations are applied.
