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
    return await ctx.db.query("timeSlots").collect();
  },
});

export const create = mutation({
  args: {
    token: v.string(),
    day: v.union(
      v.literal("Monday"),
      v.literal("Tuesday"),
      v.literal("Wednesday"),
      v.literal("Thursday"),
      v.literal("Friday")
    ),
    startTime: v.string(),
    endTime: v.string(),
    slotCode: v.string(),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const slotCode = args.slotCode.trim().toUpperCase();
    const startTime = args.startTime.trim();
    const endTime = args.endTime.trim();

    if (slotCode.length < 1) {
      throw new Error("Slot code is required");
    }

    // Check unique slotCode (case-insensitive)
    const existing = await ctx.db.query("timeSlots").collect();
    const isDuplicateCode = existing.some(
      (s) => s.slotCode.toUpperCase() === slotCode
    );
    if (isDuplicateCode) {
      throw new Error(`Time slot with code "${slotCode}" already exists`);
    }

    // Check duplicate day/time range
    const isDuplicateTime = existing.some(
      (s) =>
        s.day === args.day &&
        s.startTime === startTime &&
        s.endTime === endTime
    );
    if (isDuplicateTime) {
      throw new Error(
        `Time slot range "${startTime} - ${endTime}" already exists on ${args.day}`
      );
    }

    return await ctx.db.insert("timeSlots", {
      day: args.day,
      startTime,
      endTime,
      slotCode,
    });
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    id: v.id("timeSlots"),
    day: v.union(
      v.literal("Monday"),
      v.literal("Tuesday"),
      v.literal("Wednesday"),
      v.literal("Thursday"),
      v.literal("Friday")
    ),
    startTime: v.string(),
    endTime: v.string(),
    slotCode: v.string(),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const slotCode = args.slotCode.trim().toUpperCase();
    const startTime = args.startTime.trim();
    const endTime = args.endTime.trim();

    if (slotCode.length < 1) {
      throw new Error("Slot code is required");
    }

    // Check unique slotCode (case-insensitive) excluding itself
    const existing = await ctx.db.query("timeSlots").collect();
    const isDuplicateCode = existing.some(
      (s) => s.slotCode.toUpperCase() === slotCode && s._id !== args.id
    );
    if (isDuplicateCode) {
      throw new Error(`Time slot with code "${slotCode}" already exists`);
    }

    // Check duplicate day/time range excluding itself
    const isDuplicateTime = existing.some(
      (s) =>
        s.day === args.day &&
        s.startTime === startTime &&
        s.endTime === endTime &&
        s._id !== args.id
    );
    if (isDuplicateTime) {
      throw new Error(
        `Time slot range "${startTime} - ${endTime}" already exists on ${args.day}`
      );
    }

    return await ctx.db.patch(args.id, {
      day: args.day,
      startTime,
      endTime,
      slotCode,
    });
  },
});

export const remove = mutation({
  args: {
    token: v.string(),
    id: v.id("timeSlots"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);
    return await ctx.db.delete(args.id);
  },
});
