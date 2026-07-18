/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as availability from "../availability.js";
import type * as courses from "../courses.js";
import type * as departments from "../departments.js";
import type * as exams from "../exams.js";
import type * as lecturers from "../lecturers.js";
import type * as levels from "../levels.js";
import type * as notices from "../notices.js";
import type * as notifications from "../notifications.js";
import type * as rooms from "../rooms.js";
import type * as students from "../students.js";
import type * as timeSlots from "../timeSlots.js";
import type * as timetables from "../timetables.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  availability: typeof availability;
  courses: typeof courses;
  departments: typeof departments;
  exams: typeof exams;
  lecturers: typeof lecturers;
  levels: typeof levels;
  notices: typeof notices;
  notifications: typeof notifications;
  rooms: typeof rooms;
  students: typeof students;
  timeSlots: typeof timeSlots;
  timetables: typeof timetables;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
