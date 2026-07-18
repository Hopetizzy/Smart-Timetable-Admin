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
    return await ctx.db.query("departments").collect();
  },
});

export const create = mutation({
  args: {
    token: v.string(),
    name: v.string(),
    code: v.string(),
    hod: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const name = args.name.trim();
    const code = args.code.trim().toUpperCase();
    const hod = args.hod?.trim();

    if (name.length < 3) {
      throw new Error("Name must be at least 3 characters");
    }
    if (code.length < 2) {
      throw new Error("Code must be at least 2 characters");
    }

    // Check code uniqueness
    const existing = await ctx.db
      .query("departments")
      .withIndex("by_code", (q) => q.eq("code", code))
      .unique();

    if (existing) {
      throw new Error(`Department with code ${code} already exists`);
    }

    return await ctx.db.insert("departments", {
      name,
      code,
      hod: hod || undefined,
    });
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    id: v.id("departments"),
    name: v.string(),
    code: v.string(),
    hod: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const name = args.name.trim();
    const code = args.code.trim().toUpperCase();
    const hod = args.hod?.trim();

    if (name.length < 3) {
      throw new Error("Name must be at least 3 characters");
    }
    if (code.length < 2) {
      throw new Error("Code must be at least 2 characters");
    }

    // Check code uniqueness (if changing)
    const existing = await ctx.db
      .query("departments")
      .withIndex("by_code", (q) => q.eq("code", code))
      .unique();

    if (existing && existing._id !== args.id) {
      throw new Error(`Department with code ${code} already exists`);
    }

    await ctx.db.patch(args.id, {
      name,
      code,
      hod: hod || undefined,
    });

    return args.id;
  },
});

export const remove = mutation({
  args: {
    token: v.string(),
    id: v.id("departments"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    // Delete associated levels and courses or clean up
    // In order to keep database clean, find levels and delete them
    const levels = await ctx.db
      .query("levels")
      .withIndex("by_department", (q) => q.eq("departmentId", args.id))
      .collect();

    for (const level of levels) {
      await ctx.db.delete(level._id);
    }

    await ctx.db.delete(args.id);
    return { success: true };
  },
});
