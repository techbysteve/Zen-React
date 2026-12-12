import { getAuthUserId } from "@convex-dev/auth/server";
import { paginationOptsValidator, paginationResultValidator } from "convex/server";
import { ConvexError, v } from "convex/values";
import { movements } from "../src/movements/catalog";
import { mutation, query } from "./_generated/server";
import { movementTotals, sessionSummary } from "./schema";

export const save = mutation({
  args: sessionSummary,
  returns: v.null(),
  handler: async (ctx, summary) => {
    const userId = await getAuthUserId(ctx);
    const user = userId && await ctx.db.get("users", userId);
    if (!user) throw new ConvexError("Sign in to save a session.");

    const { sessionId, startedAt, durationMs, discipline, totals } = summary;
    const entries = Object.entries(totals);
    if (
      !sessionId.trim() || sessionId.length > 100 || !entries.length ||
      !Number.isSafeInteger(startedAt) || startedAt < 0 ||
      !Number.isSafeInteger(durationMs) || durationMs < 0 ||
      !Number.isFinite(new Date(startedAt + durationMs).getTime())
    ) {
      throw new ConvexError("Invalid session summary.");
    }

    const existing = await ctx.db.query("practiceSessions")
      .withIndex("by_userId_sessionId", (q) => q.eq("userId", user._id).eq("sessionId", sessionId))
      .unique();
    if (existing) {
      if (
        existing.startedAt !== startedAt || existing.durationMs !== durationMs ||
        existing.discipline !== discipline || Object.keys(existing.totals).length !== entries.length ||
        entries.some(([id, count]) => existing.totals[id] !== count)
      ) {
        throw new ConvexError("A different summary already exists for this session.");
      }
      return null;
    }

    // Update the account rollup only on insert, in the same transaction as
    // the summary. History can then be paged without truncating the totals.
    const practiceTotals = { ...user.practiceTotals };
    for (const [id, count] of entries) {
      const movement = movements.find((item) => item.id === id);
      if (movement?.discipline !== discipline || !Number.isSafeInteger(count) || count < 0) {
        throw new ConvexError("Invalid movement or count.");
      }
      const total = (practiceTotals[id] ?? 0) + count;
      if (!Number.isSafeInteger(total)) throw new ConvexError("Invalid movement total.");
      practiceTotals[id] = total;
    }
    await ctx.db.insert("practiceSessions", { ...summary, userId: user._id });
    await ctx.db.patch("users", user._id, { practiceTotals });
    return null;
  },
});

export const history = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(v.object(sessionSummary)),
  handler: async (ctx, { paginationOpts }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return { page: [], isDone: true, continueCursor: "" };
    const sessions = await ctx.db.query("practiceSessions")
      .withIndex("by_userId_startedAt", (q) => q.eq("userId", userId))
      .order("desc")
      .paginate(paginationOpts);
    return {
      ...sessions,
      page: sessions.page.map(({ sessionId, startedAt, durationMs, discipline, totals }) =>
        ({ sessionId, startedAt, durationMs, discipline, totals })),
    };
  },
});

export const totals = query({
  args: {},
  returns: v.union(movementTotals, v.null()),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const user = await ctx.db.get("users", userId);
    return user?.practiceTotals ?? {};
  },
});
