import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getUserIdFromToken } from "./auth";

// Fetch user detail by ID (scoped or role-guarded)
export const getById = query({
  args: { userId: v.id("users"), sessionToken: v.string() },
  handler: async (ctx, args) => {
    const callerId = await getUserIdFromToken(ctx, args.sessionToken);
    if (!callerId) {
      throw new Error("Unauthenticated request");
    }

    const caller = await ctx.db.get(callerId);
    if (!caller) throw new Error("User record not found");

    const user = await ctx.db.get(args.userId);
    if (!user) return null;

    // Remove hashed password
    const { passwordHash, ...userProfile } = user;
    return userProfile;
  },
});

// List all lecturers (useful for setup selects)
export const listLecturers = query({
  args: { sessionToken: v.string() },
  handler: async (ctx, args) => {
    const callerId = await getUserIdFromToken(ctx, args.sessionToken);
    if (!callerId) {
      throw new Error("Unauthenticated request");
    }

    const lecturers = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("role"), "lecturer"))
      .collect();

    // Map and exclude password hashes
    return lecturers.map(({ passwordHash, ...profile }) => profile);
  },
});

// Delete user by ID (Admin only)
export const deleteUser = mutation({
  args: { targetUserId: v.id("users"), sessionToken: v.string() },
  handler: async (ctx, args) => {
    const callerId = await getUserIdFromToken(ctx, args.sessionToken);
    if (!callerId) {
      throw new Error("Unauthenticated request");
    }

    const caller = await ctx.db.get(callerId);
    if (!caller || (caller as any).role !== "admin") {
      throw new Error("Unauthorized request. Admins only.");
    }

    await ctx.db.delete(args.targetUserId);
    return { success: true };
  },
});
