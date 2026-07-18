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
    
    const levels = await ctx.db.query("levels").collect();
    
    const result = [];
    for (const level of levels) {
      const dept = await ctx.db.get(level.departmentId);
      result.push({
        ...level,
        departmentName: dept ? dept.name : "Unknown",
        departmentCode: dept ? dept.code : "N/A",
      });
    }
    return result;
  },
});

export const create = mutation({
  args: {
    token: v.string(),
    departmentId: v.id("departments"),
    levelName: v.union(v.literal("ND I"), v.literal("ND II"), v.literal("HND I"), v.literal("HND II")),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    // Validate unique level within the department
    const existing = await ctx.db
      .query("levels")
      .withIndex("by_department", (q) => q.eq("departmentId", args.departmentId))
      .filter((q) => q.eq(q.field("levelName"), args.levelName))
      .unique();

    if (existing) {
      throw new Error(`Level ${args.levelName} is already configured for this department`);
    }

    return await ctx.db.insert("levels", {
      departmentId: args.departmentId,
      levelName: args.levelName,
    });
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    id: v.id("levels"),
    departmentId: v.id("departments"),
    levelName: v.union(v.literal("ND I"), v.literal("ND II"), v.literal("HND I"), v.literal("HND II")),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    // Validate unique level within the department (if changing)
    const existing = await ctx.db
      .query("levels")
      .withIndex("by_department", (q) => q.eq("departmentId", args.departmentId))
      .filter((q) => q.eq(q.field("levelName"), args.levelName))
      .unique();

    if (existing && existing._id !== args.id) {
      throw new Error(`Level ${args.levelName} is already configured for this department`);
    }

    await ctx.db.patch(args.id, {
      departmentId: args.departmentId,
      levelName: args.levelName,
    });

    return args.id;
  },
});

export const remove = mutation({
  args: {
    token: v.string(),
    id: v.id("levels"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    await ctx.db.delete(args.id);
    return { success: true };
  },
});
