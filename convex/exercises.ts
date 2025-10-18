import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listByWorkout = query({
  args: { workoutId: v.id("workouts") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("exercises")
      .withIndex("by_workout", (q) => q.eq("workoutId", args.workoutId))
      .collect();
  },
});

export const create = mutation({
  args: {
    workoutId: v.id("workouts"),
    name: v.string(),
    sets: v.array(v.object({
      reps: v.number(),
      weight: v.number(),
      completed: v.boolean(),
    })),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("exercises", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("exercises"),
    sets: v.array(v.object({
      reps: v.number(),
      weight: v.number(),
      completed: v.boolean(),
    })),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});