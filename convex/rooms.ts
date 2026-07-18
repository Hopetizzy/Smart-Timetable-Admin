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
    return await ctx.db.query("rooms").collect();
  },
});

export const create = mutation({
  args: {
    token: v.string(),
    roomName: v.string(),
    roomType: v.union(v.literal("Lecture Hall"), v.literal("Laboratory")),
    capacity: v.number(),
    features: v.array(v.string()),
    status: v.union(v.literal("Available"), v.literal("Maintenance")),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const roomName = args.roomName.trim();
    if (roomName.length < 2) {
      throw new Error("Room name must be at least 2 characters");
    }

    if (args.capacity <= 0) {
      throw new Error("Capacity must be positive");
    }

    // Check uniqueness (case-insensitive)
    const existing = await ctx.db.query("rooms").collect();
    const isDuplicate = existing.some(
      (r) => r.roomName.toLowerCase() === roomName.toLowerCase()
    );
    if (isDuplicate) {
      throw new Error(`Room with name "${roomName}" already exists`);
    }

    return await ctx.db.insert("rooms", {
      roomName,
      roomType: args.roomType,
      capacity: args.capacity,
      features: args.features,
      status: args.status,
    });
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    id: v.id("rooms"),
    roomName: v.string(),
    roomType: v.union(v.literal("Lecture Hall"), v.literal("Laboratory")),
    capacity: v.number(),
    features: v.array(v.string()),
    status: v.union(v.literal("Available"), v.literal("Maintenance")),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);

    const roomName = args.roomName.trim();
    if (roomName.length < 2) {
      throw new Error("Room name must be at least 2 characters");
    }

    if (args.capacity <= 0) {
      throw new Error("Capacity must be positive");
    }

    // Check uniqueness (case-insensitive) excluding itself
    const existing = await ctx.db.query("rooms").collect();
    const isDuplicate = existing.some(
      (r) => r.roomName.toLowerCase() === roomName.toLowerCase() && r._id !== args.id
    );
    if (isDuplicate) {
      throw new Error(`Room with name "${roomName}" already exists`);
    }

    return await ctx.db.patch(args.id, {
      roomName,
      roomType: args.roomType,
      capacity: args.capacity,
      features: args.features,
      status: args.status,
    });
  },
});

export const remove = mutation({
  args: {
    token: v.string(),
    id: v.id("rooms"),
  },
  handler: async (ctx, args) => {
    await verifyAdmin(ctx, args.token);
    return await ctx.db.delete(args.id);
  },
});
