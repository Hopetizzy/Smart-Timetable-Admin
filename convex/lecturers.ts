import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getUserIdFromToken, hashPassword } from "./auth";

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
    
    const lecturers = await ctx.db.query("lecturers").collect();
    
    const result = [];
    for (const lecturer of lecturers) {
      const dept = await ctx.db.get(lecturer.departmentId);
      result.push({
        ...lecturer,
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
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    departmentId: v.id("departments"),
    status: v.union(v.literal("Active"), v.literal("Inactive")),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const name = args.name.trim();
    const email = args.email.trim().toLowerCase();
    const phone = args.phone?.trim();

    if (name.length < 3) {
      throw new Error("Name must be at least 3 characters");
    }
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      throw new Error("Invalid email address format");
    }

    // Check email uniqueness
    const existing = await ctx.db
      .query("lecturers")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();

    if (existing) {
      throw new Error(`Lecturer with email ${email} already exists`);
    }

    // We can also create a corresponding user in the users table so they can log in
    // For this prototype, we'll auto create a user record with role "lecturer" and default password "password123"
    // Let's first search if a user with this email already exists
    let userId = undefined;
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();

    if (!existingUser) {
      // Create user record
      const passwordHash = await hashPassword("password123");
      userId = await ctx.db.insert("users", {
        fullName: name,
        email,
        passwordHash,
        role: "lecturer",
        departmentId: args.departmentId,
        phone: phone || undefined,
        createdAt: Date.now(),
      });
    } else {
      userId = existingUser._id;
    }

    return await ctx.db.insert("lecturers", {
      userId,
      name,
      email,
      phone: phone || undefined,
      departmentId: args.departmentId,
      status: args.status,
    });
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    id: v.id("lecturers"),
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    departmentId: v.id("departments"),
    status: v.union(v.literal("Active"), v.literal("Inactive")),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const name = args.name.trim();
    const email = args.email.trim().toLowerCase();
    const phone = args.phone?.trim();

    if (name.length < 3) {
      throw new Error("Name must be at least 3 characters");
    }
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      throw new Error("Invalid email address format");
    }

    // Check email uniqueness (if changing)
    const existing = await ctx.db
      .query("lecturers")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();

    if (existing && existing._id !== args.id) {
      throw new Error(`Lecturer with email ${email} already exists`);
    }

    const currentLecturer = await ctx.db.get(args.id);
    if (!currentLecturer) {
      throw new Error("Lecturer record not found");
    }

    // Update lecturer record
    await ctx.db.patch(args.id, {
      name,
      email,
      phone: phone || undefined,
      departmentId: args.departmentId,
      status: args.status,
    });

    // Update associated user record if it exists
    if (currentLecturer.userId) {
      await ctx.db.patch(currentLecturer.userId, {
        fullName: name,
        email,
        departmentId: args.departmentId,
        phone: phone || undefined,
      });
    }

    return args.id;
  },
});

export const remove = mutation({
  args: {
    token: v.string(),
    id: v.id("lecturers"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const lecturer = await ctx.db.get(args.id);
    if (lecturer) {
      // Delete associated user record
      if (lecturer.userId) {
        await ctx.db.delete(lecturer.userId);
      }
      await ctx.db.delete(args.id);
    }

    return { success: true };
  },
});
