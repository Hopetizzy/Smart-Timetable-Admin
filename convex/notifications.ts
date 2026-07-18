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

// 1. List notifications for the authenticated user
export const listForUser = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const userId = await getUserIdFromToken(ctx, args.token);
    if (!userId) {
      throw new Error("Unauthenticated request");
    }

    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    // Sort by createdAt descending
    return notifications.sort((a, b) => b.createdAt - a.createdAt);
  },
});

// 2. Mark notification as read
export const markAsRead = mutation({
  args: {
    token: v.string(),
    id: v.id("notifications"),
  },
  handler: async (ctx, args) => {
    const userId = await getUserIdFromToken(ctx, args.token);
    if (!userId) {
      throw new Error("Unauthenticated request");
    }

    const notification = await ctx.db.get(args.id);
    if (!notification || notification.userId !== userId) {
      throw new Error("Notification not found or access denied");
    }

    await ctx.db.patch(args.id, {
      isRead: true,
    });

    return { success: true };
  },
});

// 3. Admin create notification helper
export const create = mutation({
  args: {
    token: v.string(),
    userId: v.id("users"),
    title: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    // Verify admin
    await verifyAdmin(ctx, args.token);

    const id = await ctx.db.insert("notifications", {
      userId: args.userId,
      title: args.title,
      message: args.message,
      isRead: false,
      createdAt: Date.now(),
    });

    return id;
  },
});
