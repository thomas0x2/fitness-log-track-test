import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("workouts")
      .withIndex("by_date")
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { id: v.id("workouts") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    date: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const workoutId = await ctx.db.insert("workouts", {
      name: args.name,
      date: args.date ?? Date.now(),
      duration: 0,
      totalWeight: 0,
      exerciseCount: 0,
      completed: false,
    });
    return workoutId;
  },
});

export const update = mutation({
  args: {
    id: v.id("workouts"),
    duration: v.optional(v.number()),
    totalWeight: v.optional(v.number()),
    exerciseCount: v.optional(v.number()),
    notes: v.optional(v.string()),
    completed: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

export const delete_ = mutation({
  args: { id: v.id("workouts") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const getRecentStats = query({
  args: {},
  handler: async (ctx) => {
    const workouts = await ctx.db
      .query("workouts")
      .withIndex("by_date")
      .order("desc")
      .take(30);

    const totalWorkouts = workouts.length;
    const completedWorkouts = workouts.filter(w => w.completed).length;
    const totalWeight = workouts.reduce((sum, w) => sum + w.totalWeight, 0);
    const avgDuration = totalWorkouts > 0 
      ? workouts.reduce((sum, w) => sum + w.duration, 0) / totalWorkouts 
      : 0;

    return {
      totalWorkouts,
      completedWorkouts,
      totalWeight,
      avgDuration: Math.round(avgDuration),
      completionRate: totalWorkouts > 0 ? Math.round((completedWorkouts / totalWorkouts) * 100) : 0,
    };
  },
});