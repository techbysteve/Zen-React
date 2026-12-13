import { getAuthUserId } from "@convex-dev/auth/server";
import { paginationOptsValidator, paginationResultValidator } from "convex/server";
import { ConvexError, v, type Infer } from "convex/values";
import { movements } from "../src/features/movements/catalog";
import { mutation, query } from "./_generated/server";
import { movementTotals, sessionSummary } from "./schema";

type SessionSummary = Infer<typeof sessionSummary>;

function sameSummary(existing: SessionSummary, summary: SessionSummary) {
  return (
    existing.startedAt === summary.startedAt &&
    existing.durationMs === summary.durationMs &&
    existing.discipline === summary.discipline &&
    Object.keys(existing.totals).length === Object.keys(summary.totals).length &&
    Object.entries(summary.totals).every(([id, count]) => existing.totals[id] === count)
  );
}

function addSession(previous: Record<string, number> | undefined, summary: SessionSummary) {
  const { sessionId, startedAt, durationMs, discipline, totals } = summary;
  const entries = Object.entries(totals);
  if (
    !sessionId.trim() ||
    sessionId.length > 100 ||
    !entries.length ||
    !Number.isSafeInteger(startedAt) ||
    startedAt < 0 ||
    !Number.isSafeInteger(durationMs) ||
    durationMs < 0 ||
    !Number.isFinite(new Date(startedAt + durationMs).getTime())
  ) {
    throw new ConvexError("Invalid session summary.");
  }

  const practiceTotals = { ...previous };
  for (const [id, count] of entries) {
    const movement = movements.find((item) => item.id === id);
    if (movement?.discipline !== discipline || !Number.isSafeInteger(count) || count < 0) {
      throw new ConvexError("Invalid movement or count.");
    }
    const total = (practiceTotals[id] ?? 0) + count;
    if (!Number.isSafeInteger(total)) throw new ConvexError("Invalid movement total.");
    practiceTotals[id] = total;
  }
  return practiceTotals;
}

export const save = mutation({
  args: { expectedUserId: v.id("users"), summary: sessionSummary },
  returns: v.null(),
  handler: async (ctx, { expectedUserId, summary }) => {
    // A pending mutation can reconnect after an account change. Only the
    // authenticated identity determines ownership, even on a retry.
    const userId = await getAuthUserId(ctx);
    if (!userId || userId !== expectedUserId) {
      throw new ConvexError("Sign in with the account that started this session.");
    }
    const user = await ctx.db.get("users", userId);
    if (!user) throw new ConvexError("This account is no longer available.");

    const existing = await ctx.db
      .query("practiceSessions")
      .withIndex("by_userId_sessionId", (q) => q.eq("userId", userId).eq("summary.sessionId", summary.sessionId))
      .unique();
    if (existing) {
      if (!sameSummary(existing.summary, summary)) {
        throw new ConvexError("A different summary already exists for this session.");
      }
      return null;
    }

    // Keep totals across all pages in the same transaction as the new summary.
    const practiceTotals = addSession(user.practiceTotals, summary);
    await ctx.db.insert("practiceSessions", { userId, summary });
    await ctx.db.patch("users", userId, { practiceTotals });
    return null;
  },
});

export const history = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(sessionSummary),
  handler: async (ctx, { paginationOpts }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return { page: [], isDone: true, continueCursor: "" };
    const sessions = await ctx.db
      .query("practiceSessions")
      .withIndex("by_userId_startedAt", (q) => q.eq("userId", userId))
      .order("desc")
      .paginate(paginationOpts);
    return { ...sessions, page: sessions.page.map(({ summary }) => summary) };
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
