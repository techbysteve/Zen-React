import { getAuthUserId } from "@convex-dev/auth/server";
import { paginationOptsValidator, paginationResultValidator } from "convex/server";
import { ConvexError, v, type Infer } from "convex/values";
import { movements, sequenceMovements } from "../src/features/movements/catalog";
import { sequenceTargets } from "../src/features/movements/levels";
import { mutation, query } from "./_generated/server";
import { lessonCompletion } from "./schema";

type LessonCompletion = Infer<typeof lessonCompletion>;

function validateCompletion({ completionId, completedAt, kind, results }: LessonCompletion) {
  const first = movements.find(({ id }) => id === results[0]?.movementId);
  if (
    !completionId.trim() ||
    completionId.length > 100 ||
    !first ||
    !Number.isSafeInteger(completedAt) ||
    completedAt < 0 ||
    !Number.isFinite(new Date(completedAt).getTime())
  ) {
    throw new ConvexError("Invalid lesson completion.");
  }
  if (kind === "individual") {
    if (results.length !== 1 || !Number.isSafeInteger(results[0].count) || results[0].count < 1) {
      throw new ConvexError("Complete at least one round or repetition first.");
    }
    return;
  }

  const steps = sequenceMovements(first);
  const target = sequenceTargets[first.discipline];
  if (
    results.length !== steps.length ||
    steps.some(({ id }, index) => results[index].movementId !== id || results[index].count !== target)
  ) {
    throw new ConvexError("Finish every movement in the guided sequence first.");
  }
}

function sameCompletion(a: LessonCompletion, b: LessonCompletion) {
  return (
    a.kind === b.kind &&
    a.completedAt === b.completedAt &&
    a.results.length === b.results.length &&
    a.results.every(
      ({ movementId, count }, index) => b.results[index].movementId === movementId && b.results[index].count === count,
    )
  );
}

export const save = mutation({
  args: { expectedUserId: v.id("users"), completion: lessonCompletion },
  returns: v.null(),
  handler: async (ctx, { expectedUserId, completion }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId || userId !== expectedUserId) {
      throw new ConvexError("Sign in with the account that started this lesson.");
    }
    if (!(await ctx.db.get("users", userId))) throw new ConvexError("This account is no longer available.");

    const existing = await ctx.db
      .query("lessonCompletions")
      .withIndex("by_userId_completionId", (q) =>
        q.eq("userId", userId).eq("completion.completionId", completion.completionId),
      )
      .unique();
    if (existing) {
      if (!sameCompletion(existing.completion, completion)) {
        throw new ConvexError("A different lesson completion already uses this ID.");
      }
      return null;
    }

    validateCompletion(completion);
    await ctx.db.insert("lessonCompletions", { userId, completion });
    return null;
  },
});

export const history = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(lessonCompletion),
  handler: async (ctx, { paginationOpts }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Sign in to view your Learn history.");
    const completions = await ctx.db
      .query("lessonCompletions")
      .withIndex("by_userId_completedAt", (q) => q.eq("userId", userId))
      .order("desc")
      .paginate(paginationOpts);
    return { ...completions, page: completions.page.map(({ completion }) => completion) };
  },
});
