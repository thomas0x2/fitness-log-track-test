import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  workouts: defineTable({
    name: v.string(),
    date: v.number(), // timestamp
    duration: v.number(), // minutes
    totalWeight: v.number(), // total weight lifted
    exerciseCount: v.number(),
    notes: v.optional(v.string()),
    completed: v.boolean(),
  }).index("by_date", ["date"]),

  exercises: defineTable({
    workoutId: v.id("workouts"),
    name: v.string(),
    sets: v.array(v.object({
      reps: v.number(),
      weight: v.number(),
      completed: v.boolean(),
    })),
    restTime: v.optional(v.number()), // seconds
    notes: v.optional(v.string()),
  }).index("by_workout", ["workoutId"]),

  exerciseTemplates: defineTable({
    name: v.string(),
    category: v.string(), // "chest", "back", "legs", etc.
    muscleGroups: v.array(v.string()),
    instructions: v.optional(v.string()),
  }).index("by_category", ["category"]),

  progressRecords: defineTable({
    exerciseName: v.string(),
    date: v.number(),
    maxWeight: v.number(),
    totalVolume: v.number(), // sets * reps * weight
    personalRecord: v.boolean(),
  }).index("by_exercise_and_date", ["exerciseName", "date"]),
});