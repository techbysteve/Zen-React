import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const movementTotals = v.record(v.string(), v.number());
export const sessionSummary = v.object({
  sessionId: v.string(),
  startedAt: v.number(),
  durationMs: v.number(),
  discipline: v.union(v.literal("Yoga"), v.literal("Pilates")),
  totals: movementTotals,
});
export const lessonCompletion = v.object({
  completionId: v.string(),
  completedAt: v.number(),
  kind: v.union(v.literal("individual"), v.literal("guided")),
  results: v.array(v.object({ movementId: v.string(), count: v.number() })),
});

export default defineSchema({
  users: defineTable({
    name: v.optional(v.string()),
    practiceTotals: v.optional(movementTotals),
  }),
  practiceSessions: defineTable({ userId: v.id("users"), summary: sessionSummary })
    .index("by_userId_sessionId", ["userId", "summary.sessionId"])
    .index("by_userId_startedAt", ["userId", "summary.startedAt"]),
  lessonCompletions: defineTable({ userId: v.id("users"), completion: lessonCompletion })
    .index("by_userId_completionId", ["userId", "completion.completionId"])
    .index("by_userId_completedAt", ["userId", "completion.completedAt"]),
});
