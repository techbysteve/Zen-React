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

export default defineSchema({
  users: defineTable({
    name: v.optional(v.string()),
    practiceTotals: v.optional(movementTotals),
  }),
  practiceSessions: defineTable({ userId: v.id("users"), summary: sessionSummary })
    .index("by_userId_sessionId", ["userId", "summary.sessionId"])
    .index("by_userId_startedAt", ["userId", "summary.startedAt"]),
});
