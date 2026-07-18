import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getUserIdFromToken } from "./auth";

// Stable salt for password hashing
const SALT = "hope-tech-salt-123456";

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + SALT);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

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

// 1. List all students (users with role student)
export const list = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const students = await ctx.db
      .query("users")
      .collect();

    const filtered = students.filter((u) => u.role === "student");
    const result = [];

    for (const student of filtered) {
      let deptName = "Unknown";
      let deptCode = "N/A";
      if (student.departmentId) {
        const dept = await ctx.db.get(student.departmentId);
        if (dept) {
          deptName = dept.name;
          deptCode = dept.code;
        }
      }

      let levelName = "N/A";
      if (student.levelId) {
        const level = await ctx.db.get(student.levelId);
        if (level) {
          levelName = level.levelName;
        }
      }

      result.push({
        ...student,
        departmentName: deptName,
        departmentCode: deptCode,
        levelName,
      });
    }

    return result;
  },
});

// 2. Create student
export const create = mutation({
  args: {
    token: v.string(),
    fullName: v.string(),
    email: v.string(),
    matricNumber: v.string(),
    departmentId: v.id("departments"),
    levelId: v.id("levels"),
    phone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const name = args.fullName.trim();
    const email = args.email.trim().toLowerCase();
    const matric = args.matricNumber.trim().toUpperCase();

    if (name.length < 3) {
      throw new Error("Full name must be at least 3 characters");
    }
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      throw new Error("Invalid email address format");
    }
    if (matric.length < 3) {
      throw new Error("Invalid matriculation number");
    }

    // Check duplicate email
    const existingEmail = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (existingEmail) {
      throw new Error("Email already registered");
    }

    // Check duplicate matric
    const existingMatric = await ctx.db
      .query("users")
      .withIndex("by_matric", (q) => q.eq("matricNumber", matric))
      .unique();
    if (existingMatric) {
      throw new Error("Matriculation number already registered");
    }

    // Default password is password123
    const passwordHash = await hashPassword("password123");

    const studentId = await ctx.db.insert("users", {
      fullName: name,
      email,
      passwordHash,
      role: "student",
      matricNumber: matric,
      departmentId: args.departmentId,
      levelId: args.levelId,
      phone: args.phone?.trim(),
      createdAt: Date.now(),
    });

    return studentId;
  },
});

// 3. Update student details
export const update = mutation({
  args: {
    token: v.string(),
    id: v.id("users"),
    fullName: v.string(),
    email: v.string(),
    matricNumber: v.string(),
    departmentId: v.id("departments"),
    levelId: v.id("levels"),
    phone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const student = await ctx.db.get(args.id);
    if (!student || student.role !== "student") {
      throw new Error("Student record not found");
    }

    const name = args.fullName.trim();
    const email = args.email.trim().toLowerCase();
    const matric = args.matricNumber.trim().toUpperCase();

    if (name.length < 3) {
      throw new Error("Full name must be at least 3 characters");
    }
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      throw new Error("Invalid email address format");
    }

    // Check duplicate email
    const existingEmail = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (existingEmail && existingEmail._id !== student._id) {
      throw new Error("Email already registered to another user");
    }

    // Check duplicate matric
    const existingMatric = await ctx.db
      .query("users")
      .withIndex("by_matric", (q) => q.eq("matricNumber", matric))
      .unique();
    if (existingMatric && existingMatric._id !== student._id) {
      throw new Error("Matriculation number already registered to another user");
    }

    await ctx.db.patch(student._id, {
      fullName: name,
      email,
      matricNumber: matric,
      departmentId: args.departmentId,
      levelId: args.levelId,
      phone: args.phone?.trim(),
    });

    return { success: true };
  },
});

// 4. Remove student
export const remove = mutation({
  args: {
    token: v.string(),
    id: v.id("users"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const student = await ctx.db.get(args.id);
    if (!student || student.role !== "student") {
      throw new Error("Student record not found");
    }

    // Remove user sessions
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_token")
      .collect();
    const userSessions = sessions.filter((s) => s.userId === student._id);
    for (const session of userSessions) {
      await ctx.db.delete(session._id);
    }

    // Delete user record
    await ctx.db.delete(student._id);

    return { success: true };
  },
});
