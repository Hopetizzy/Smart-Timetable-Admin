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
    const userId = await getUserIdFromToken(ctx, args.token);
    if (!userId) {
      throw new Error("Unauthenticated request");
    }

    const notices = await ctx.db
      .query("notices")
      .order("desc")
      .collect();

    return notices;
  },
});

export const create = mutation({
  args: {
    token: v.string(),
    title: v.string(),
    content: v.string(),
    category: v.union(v.literal("General"), v.literal("Academic"), v.literal("Exams"), v.literal("Department")),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const noticeId = await ctx.db.insert("notices", {
      title: args.title,
      content: args.content,
      category: args.category,
      createdAt: Date.now(),
    });

    return noticeId;
  },
});

export const remove = mutation({
  args: {
    token: v.string(),
    id: v.id("notices"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    await ctx.db.delete(args.id);
    return { success: true };
  },
});
