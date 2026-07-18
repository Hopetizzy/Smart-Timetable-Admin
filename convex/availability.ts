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
  args: {
    token: v.string(),
    lecturerId: v.id("lecturers"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    return await ctx.db
      .query("availability")
      .withIndex("by_lecturer", (q) => q.eq("lecturerId", args.lecturerId))
      .collect();
  },
});

export const toggle = mutation({
  args: {
    token: v.string(),
    lecturerId: v.id("lecturers"),
    timeSlotId: v.id("timeSlots"),
    available: v.boolean(),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    // Verify lecturer and timeSlot exist
    const lec = await ctx.db.get(args.lecturerId);
    if (!lec) {
      throw new Error("Lecturer not found");
    }
    const slot = await ctx.db.get(args.timeSlotId);
    if (!slot) {
      throw new Error("Time slot not found");
    }

    // Find existing override record
    const existing = await ctx.db
      .query("availability")
      .withIndex("by_lecturer_slot", (q) =>
        q.eq("lecturerId", args.lecturerId).eq("timeSlotId", args.timeSlotId)
      )
      .unique();

    if (existing) {
      // Update record
      await ctx.db.patch(existing._id, {
        available: args.available,
      });
      return existing._id;
    } else {
      // Insert new override record
      return await ctx.db.insert("availability", {
        lecturerId: args.lecturerId,
        timeSlotId: args.timeSlotId,
        available: args.available,
      });
    }
  },
});
