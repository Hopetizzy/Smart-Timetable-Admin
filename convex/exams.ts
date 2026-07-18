import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getUserIdFromToken } from "./auth";
import type { Id, Doc } from "./_generated/dataModel";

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

export const list = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const userId: Id<"users"> | null = await getUserIdFromToken(ctx, args.token);
    if (!userId) {
      throw new Error("Unauthenticated request");
    }

    const user: Doc<"users"> | null = await ctx.db.get(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const exams = await ctx.db.query("exams").collect();
    const result = [];

    let studentDeptId: Id<"departments"> | undefined = undefined;
    let studentLevelName: string | undefined = undefined;

    if (user.role === "student") {
      studentDeptId = user.departmentId;
      if (user.levelId) {
        const levelDoc = await ctx.db.get(user.levelId);
        if (levelDoc) {
          studentLevelName = levelDoc.levelName;
        }
      }

      if (!studentDeptId || !studentLevelName) {
        return [];
      }
    }

    for (const exam of exams) {
      const course = await ctx.db.get(exam.courseId);
      const level = await ctx.db.get(exam.levelId);
      
      let courseCode = "N/A";
      let courseTitle = "Unknown";
      let courseDeptId = undefined;
      if (course) {
        courseCode = course.code;
        courseTitle = course.title;
        courseDeptId = course.departmentId;
      }

      let levelName = "N/A";
      if (level) {
        levelName = level.levelName;
      }

      if (user.role === "student") {
        if (courseDeptId !== studentDeptId || levelName !== studentLevelName) {
          continue;
        }
      }

      result.push({
        ...exam,
        courseCode,
        courseTitle,
        levelName,
      });
    }

    return result;
  },
});

export const create = mutation({
  args: {
    token: v.string(),
    courseId: v.id("courses"),
    dateText: v.string(),
    timeText: v.string(),
    venue: v.string(),
    levelId: v.id("levels"),
    session: v.string(),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const dateText = args.dateText.trim();
    const timeText = args.timeText.trim();
    const venue = args.venue.trim();

    if (!dateText || !timeText || !venue) {
      throw new Error("Date, time, and venue are required fields");
    }

    // Check duplicate exam for this course in the same session
    const existing = await ctx.db.query("exams").collect();
    const isDuplicate = existing.some(
      (e) => e.courseId === args.courseId && e.session === args.session
    );
    if (isDuplicate) {
      throw new Error("An exam schedule already exists for this course in the selected session");
    }

    return await ctx.db.insert("exams", {
      courseId: args.courseId,
      dateText,
      timeText,
      venue,
      levelId: args.levelId,
      session: args.session,
    });
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    id: v.id("exams"),
    courseId: v.id("courses"),
    dateText: v.string(),
    timeText: v.string(),
    venue: v.string(),
    levelId: v.id("levels"),
    session: v.string(),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const dateText = args.dateText.trim();
    const timeText = args.timeText.trim();
    const venue = args.venue.trim();

    if (!dateText || !timeText || !venue) {
      throw new Error("Date, time, and venue are required fields");
    }

    // Check duplicate exam for this course in the same session excluding itself
    const existing = await ctx.db.query("exams").collect();
    const isDuplicate = existing.some(
      (e) => e.courseId === args.courseId && e.session === args.session && e._id !== args.id
    );
    if (isDuplicate) {
      throw new Error("An exam schedule already exists for this course in the selected session");
    }

    await ctx.db.patch(args.id, {
      courseId: args.courseId,
      dateText,
      timeText,
      venue,
      levelId: args.levelId,
      session: args.session,
    });

    return args.id;
  },
});

export const remove = mutation({
  args: {
    token: v.string(),
    id: v.id("exams"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);
    await ctx.db.delete(args.id);
    return { success: true };
  },
});
