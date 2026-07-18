import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getUserIdFromToken } from "./auth";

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
    await verifyAdmin(ctx, args.token);

    const courses = await ctx.db.query("courses").collect();
    const joined = [];

    for (const course of courses) {
      const dept = await ctx.db.get(course.departmentId);
      const lvl = await ctx.db.get(course.levelId);
      const lec = await ctx.db.get(course.lecturerId);

      joined.push({
        ...course,
        departmentName: dept ? dept.name : "Unknown Department",
        departmentCode: dept ? dept.code : "N/A",
        levelName: lvl ? lvl.levelName : "Unknown Level",
        lecturerName: lec ? lec.name : "Unassigned",
      });
    }

    return joined;
  },
});

export const create = mutation({
  args: {
    token: v.string(),
    code: v.string(),
    title: v.string(),
    creditUnit: v.number(),
    semester: v.union(v.literal("First"), v.literal("Second")),
    levelId: v.id("levels"),
    departmentId: v.id("departments"),
    lecturerId: v.id("lecturers"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const code = args.code.trim().toUpperCase();
    const title = args.title.trim();

    if (code.length < 3) {
      throw new Error("Course code must be at least 3 characters");
    }
    if (title.length < 3) {
      throw new Error("Course title must be at least 3 characters");
    }

    if (args.creditUnit < 1 || args.creditUnit > 6) {
      throw new Error("Credit Unit must be between 1 and 6");
    }

    // Check unique code (case-insensitive)
    const existing = await ctx.db.query("courses").collect();
    const isDuplicate = existing.some(
      (c) => c.code.toUpperCase() === code
    );
    if (isDuplicate) {
      throw new Error(`Course with code "${code}" already exists`);
    }

    // Verify relations exist
    const dept = await ctx.db.get(args.departmentId);
    if (!dept) {
      throw new Error("Department not found");
    }
    const lvl = await ctx.db.get(args.levelId);
    if (!lvl) {
      throw new Error("Level not found");
    }
    const lec = await ctx.db.get(args.lecturerId);
    if (!lec) {
      throw new Error("Lecturer not found");
    }

    return await ctx.db.insert("courses", {
      code,
      title,
      creditUnit: args.creditUnit,
      semester: args.semester,
      levelId: args.levelId,
      departmentId: args.departmentId,
      lecturerId: args.lecturerId,
    });
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    id: v.id("courses"),
    code: v.string(),
    title: v.string(),
    creditUnit: v.number(),
    semester: v.union(v.literal("First"), v.literal("Second")),
    levelId: v.id("levels"),
    departmentId: v.id("departments"),
    lecturerId: v.id("lecturers"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const code = args.code.trim().toUpperCase();
    const title = args.title.trim();

    if (code.length < 3) {
      throw new Error("Course code must be at least 3 characters");
    }
    if (title.length < 3) {
      throw new Error("Course title must be at least 3 characters");
    }

    if (args.creditUnit < 1 || args.creditUnit > 6) {
      throw new Error("Credit Unit must be between 1 and 6");
    }

    // Check unique code (case-insensitive) excluding itself
    const existing = await ctx.db.query("courses").collect();
    const isDuplicate = existing.some(
      (c) => c.code.toUpperCase() === code && c._id !== args.id
    );
    if (isDuplicate) {
      throw new Error(`Course with code "${code}" already exists`);
    }

    // Verify relations exist
    const dept = await ctx.db.get(args.departmentId);
    if (!dept) {
      throw new Error("Department not found");
    }
    const lvl = await ctx.db.get(args.levelId);
    if (!lvl) {
      throw new Error("Level not found");
    }
    const lec = await ctx.db.get(args.lecturerId);
    if (!lec) {
      throw new Error("Lecturer not found");
    }

    return await ctx.db.patch(args.id, {
      code,
      title,
      creditUnit: args.creditUnit,
      semester: args.semester,
      levelId: args.levelId,
      departmentId: args.departmentId,
      lecturerId: args.lecturerId,
    });
  },
});

export const remove = mutation({
  args: {
    token: v.string(),
    id: v.id("courses"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);
    return await ctx.db.delete(args.id);
  },
});
