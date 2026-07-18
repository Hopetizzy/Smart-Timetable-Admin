import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getUserIdFromToken } from "./auth";
import {
  validateAcademicSetup,
  generateTimetableDraft,
  computeTimetableStatistics,
} from "../packages/scheduling/index";

async function verifyAdmin(ctx: any, token: string) {
  const userId = await getUserIdFromToken(ctx, token);
  if (!userId) {
    throw new Error("Unauthenticated request");
  }
  const user = await ctx.db.get(userId);
  if (!user || user.role !== "admin") {
    throw new Error("Unauthorized request. Admins only.");
  }
  return user;
}

// 1. Run Pre Generation Validation Checks
export const runValidation = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const courses = await ctx.db.query("courses").collect();
    const rooms = await ctx.db.query("rooms").collect();
    const lecturers = await ctx.db.query("lecturers").collect();
    const timeSlots = await ctx.db.query("timeSlots").collect();

    return validateAcademicSetup({ courses, rooms, lecturers, timeSlots });
  },
});

// 2. Fetch Active Draft Timetable Metadata
export const getDraft = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);
    return await ctx.db
      .query("timetables")
      .withIndex("by_status", (q) => q.eq("status", "draft"))
      .first();
  },
});

// 3. Fetch Active Draft Timetable with all allocations (entries)
export const getDraftWithEntries = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const draft = await ctx.db
      .query("timetables")
      .withIndex("by_status", (q) => q.eq("status", "draft"))
      .first();

    if (!draft) return null;

    const entries = await ctx.db
      .query("timetableEntries")
      .withIndex("by_timetable", (q) => q.eq("timetableId", draft._id))
      .collect();

    return { timetable: draft, entries };
  },
});

// 4. Create a new draft run configuration
export const createDraft = mutation({
  args: {
    token: v.string(),
    session: v.string(),
    semester: v.union(v.literal("First"), v.literal("Second")),
  },
  handler: async (ctx, args) => {
    const user = await verifyAdmin(ctx, args.token);

    // If an active draft already exists, delete it and all its entries first
    const existing = await ctx.db
      .query("timetables")
      .withIndex("by_status", (q) => q.eq("status", "draft"))
      .first();

    if (existing) {
      const oldEntries = await ctx.db
        .query("timetableEntries")
        .withIndex("by_timetable", (q) => q.eq("timetableId", existing._id))
        .collect();

      for (const entry of oldEntries) {
        await ctx.db.delete(entry._id);
      }
      await ctx.db.delete(existing._id);
    }

    const timetableId = await ctx.db.insert("timetables", {
      version: "Draft Version",
      session: args.session,
      semester: args.semester,
      generatedBy: user._id,
      generatedAt: Date.now(),
      status: "draft",
      statistics: {
        totalCourses: 0,
        scheduledCourses: 0,
        unscheduledCourses: 0,
        conflictsResolved: 0,
        roomsUsed: 0,
      },
    });

    return timetableId;
  },
});

// 5. Run Scheduling Generator on the Draft configuration
export const generate = mutation({
  args: {
    token: v.string(),
    timetableId: v.id("timetables"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const draft = await ctx.db.get(args.timetableId);
    if (!draft || draft.status !== "draft") {
      throw new Error("Draft timetable not found");
    }

    // Fetch setup elements
    const courses = await ctx.db.query("courses").collect();
    const rooms = await ctx.db.query("rooms").collect();
    const lecturers = await ctx.db.query("lecturers").collect();
    const timeSlots = await ctx.db.query("timeSlots").collect();
    const availabilities = await ctx.db.query("availability").collect();

    // Perform validation
    const audit = validateAcademicSetup({ courses, rooms, lecturers, timeSlots });
    if (!audit.isValid) {
      throw new Error("Cannot generate: inventory has validation errors.");
    }

    // Run priority allocation algorithm
    const result = generateTimetableDraft({
      courses,
      rooms,
      lecturers,
      timeSlots,
      availabilities,
    });

    // Delete existing entries for this draft run
    const existingEntries = await ctx.db
      .query("timetableEntries")
      .withIndex("by_timetable", (q) => q.eq("timetableId", draft._id))
      .collect();

    for (const item of existingEntries) {
      await ctx.db.delete(item._id);
    }

    // Insert new generated draft entries
    for (const entry of result.entries) {
      await ctx.db.insert("timetableEntries", {
        timetableId: draft._id,
        courseId: entry.courseId as any,
        roomId: entry.roomId as any,
        lecturerId: entry.lecturerId as any,
        levelId: entry.levelId as any,
        departmentId: entry.departmentId as any,
        timeSlotId: entry.timeSlotId as any,
      });
    }

    // Compute statistics
    const stats = computeTimetableStatistics(courses.length, result.entries, 0);

    // Update timetable run statistics
    await ctx.db.patch(draft._id, {
      statistics: stats,
    });

    return { success: true, stats, unscheduledCourses: result.unscheduledCourses };
  },
});

// 6. Update single entry mapping (interactive manual reallocation)
export const updateEntry = mutation({
  args: {
    token: v.string(),
    entryId: v.id("timetableEntries"),
    roomId: v.id("rooms"),
    timeSlotId: v.id("timeSlots"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const entry = await ctx.db.get(args.entryId);
    if (!entry) {
      throw new Error("Timetable entry not found");
    }

    // Fetch timetable
    const draft = await ctx.db.get(entry.timetableId);
    if (!draft || draft.status !== "draft") {
      throw new Error("Timetable is not in editable draft status");
    }

    // Fetch classroom
    const room = await ctx.db.get(args.roomId);
    if (!room || room.status !== "Available") {
      throw new Error("Classroom is unavailable or set to Maintenance");
    }

    // Validate lecturer availability override
    const availability = await ctx.db
      .query("availability")
      .withIndex("by_lecturer_slot", (q) =>
        q.eq("lecturerId", entry.lecturerId).eq("timeSlotId", args.timeSlotId)
      )
      .first();

    if (availability && !availability.available) {
      throw new Error("Lecturer is unavailable during this selected time slot");
    }

    // Fetch other entries to check overlap clashes
    const otherEntries = await ctx.db
      .query("timetableEntries")
      .withIndex("by_timetable", (q) => q.eq("timetableId", draft._id))
      .collect();

    const filtered = otherEntries.filter((item) => item._id !== entry._id);

    // Clash checks
    const roomOccupied = filtered.some(
      (item) => item.roomId === args.roomId && item.timeSlotId === args.timeSlotId
    );
    if (roomOccupied) {
      throw new Error("Classroom is already double booked in this slot");
    }

    const lecturerOccupied = filtered.some(
      (item) => item.lecturerId === entry.lecturerId && item.timeSlotId === args.timeSlotId
    );
    if (lecturerOccupied) {
      throw new Error("Lecturer is already teaching another course in this slot");
    }

    const levelOccupied = filtered.some(
      (item) => item.levelId === entry.levelId && item.timeSlotId === args.timeSlotId
    );
    if (levelOccupied) {
      throw new Error("Student level group already has another scheduled class in this slot");
    }

    // All clear: update entry mapping
    await ctx.db.patch(entry._id, {
      roomId: args.roomId,
      timeSlotId: args.timeSlotId,
    });

    // Update timetable statistics (rooms used count might have changed)
    const allEntries = await ctx.db
      .query("timetableEntries")
      .withIndex("by_timetable", (q) => q.eq("timetableId", draft._id))
      .collect();

    const coursesCount = await (await ctx.db.query("courses").collect()).length;
    const stats = computeTimetableStatistics(coursesCount, allEntries, 0);

    await ctx.db.patch(draft._id, {
      statistics: stats,
    });

    return { success: true };
  },
});

// 7. Publish the timetable run
export const publish = mutation({
  args: {
    token: v.string(),
    timetableId: v.id("timetables"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const timetable = await ctx.db.get(args.timetableId);
    if (!timetable || timetable.status !== "draft") {
      throw new Error("Draft timetable not found");
    }

    // Retrieve active draft version counts to increment version code
    const publishedList = await ctx.db
      .query("timetables")
      .withIndex("by_status", (q) => q.eq("status", "published"))
      .collect();

    const versionCode = `Version ${publishedList.length + 1}`;

    // Archive all previously published timetables
    for (const item of publishedList) {
      await ctx.db.patch(item._id, {
        status: "archived",
      });
    }

    // Publish this timetable
    await ctx.db.patch(timetable._id, {
      version: versionCode,
      status: "published",
      generatedAt: Date.now(),
    });

    return { success: true };
  },
});

// 8. List published timetables
export const listPublished = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);
    return await ctx.db
      .query("timetables")
      .withIndex("by_status", (q) => q.eq("status", "published"))
      .collect();
  },
});

// 9. Manually add a course to draft (e.g. placing an unscheduled course)
export const addEntry = mutation({
  args: {
    token: v.string(),
    timetableId: v.id("timetables"),
    courseId: v.id("courses"),
    roomId: v.id("rooms"),
    timeSlotId: v.id("timeSlots"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const draft = await ctx.db.get(args.timetableId);
    if (!draft || draft.status !== "draft") {
      throw new Error("Draft timetable not found or not editable");
    }

    const course = await ctx.db.get(args.courseId);
    if (!course) {
      throw new Error("Course not found");
    }

    // Clash checks
    const otherEntries = await ctx.db
      .query("timetableEntries")
      .withIndex("by_timetable", (q) => q.eq("timetableId", draft._id))
      .collect();

    const roomOccupied = otherEntries.some(
      (item) => item.roomId === args.roomId && item.timeSlotId === args.timeSlotId
    );
    if (roomOccupied) {
      throw new Error("Classroom is already double booked in this slot");
    }

    const lecturerOccupied = otherEntries.some(
      (item) => item.lecturerId === course.lecturerId && item.timeSlotId === args.timeSlotId
    );
    if (lecturerOccupied) {
      throw new Error("Lecturer is already teaching another course in this slot");
    }

    const levelOccupied = otherEntries.some(
      (item) => item.levelId === course.levelId && item.timeSlotId === args.timeSlotId
    );
    if (levelOccupied) {
      throw new Error("Student level group already has another scheduled class in this slot");
    }

    // Insert entry
    await ctx.db.insert("timetableEntries", {
      timetableId: draft._id,
      courseId: args.courseId,
      roomId: args.roomId,
      lecturerId: course.lecturerId,
      levelId: course.levelId,
      departmentId: course.departmentId,
      timeSlotId: args.timeSlotId,
    });

    // Update stats
    const allEntries = await ctx.db
      .query("timetableEntries")
      .withIndex("by_timetable", (q) => q.eq("timetableId", draft._id))
      .collect();

    const coursesCount = await (await ctx.db.query("courses").collect()).length;
    const stats = computeTimetableStatistics(coursesCount, allEntries, 0);

    await ctx.db.patch(draft._id, {
      statistics: stats,
    });

    return { success: true };
  },
});

// 10. Fetch specific Timetable and entries by ID
export const getById = query({
  args: { token: v.string(), id: v.id("timetables") },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const timetable = await ctx.db.get(args.id);
    if (!timetable) return null;

    const entries = await ctx.db
      .query("timetableEntries")
      .withIndex("by_timetable", (q) => q.eq("timetableId", timetable._id))
      .collect();

    return { timetable, entries };
  },
});

// Fetch active published timetable and join relation details for students/lecturers
export const getPublishedWithEntries = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const userId = await getUserIdFromToken(ctx, args.token);
    if (!userId) {
      throw new Error("Unauthenticated request");
    }

    const timetable = await ctx.db
      .query("timetables")
      .withIndex("by_status", (q) => q.eq("status", "published"))
      .first();

    if (!timetable) return null;

    const entries = await ctx.db
      .query("timetableEntries")
      .withIndex("by_timetable", (q) => q.eq("timetableId", timetable._id))
      .collect();

    const resultEntries = [];
    for (const entry of entries) {
      const course = await ctx.db.get(entry.courseId);
      const room = await ctx.db.get(entry.roomId);
      const lecturer = await ctx.db.get(entry.lecturerId);
      const timeSlot = await ctx.db.get(entry.timeSlotId);
      const level = await ctx.db.get(entry.levelId);
      const dept = await ctx.db.get(entry.departmentId);

      resultEntries.push({
        ...entry,
        courseCode: course ? course.code : "N/A",
        courseTitle: course ? course.title : "Unknown",
        courseCredit: course ? course.creditUnit : 0,
        roomName: room ? room.roomName : "Unknown",
        roomCapacity: room ? room.capacity : 0,
        lecturerName: lecturer ? lecturer.name : "Unknown",
        lecturerEmail: lecturer ? lecturer.email : "",
        day: timeSlot ? timeSlot.day : "Monday",
        startTime: timeSlot ? timeSlot.startTime : "",
        endTime: timeSlot ? timeSlot.endTime : "",
        slotCode: timeSlot ? timeSlot.slotCode : "",
        levelName: level ? level.levelName : "N/A",
        departmentName: dept ? dept.name : "Unknown",
        departmentCode: dept ? dept.code : "N/A",
      });
    }

    return { timetable, entries: resultEntries };
  },
});
