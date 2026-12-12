import { vGoogleProfile } from "@convex-dev/auth/methods/google/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { components } from "./_generated/api";
import { internalMutation, query } from "./_generated/server";

export const createUser = internalMutation({
  args: {
    method: v.union(
      v.object({ name: v.literal("emailPassword"), profile: v.object({}) }),
      v.object({ name: v.literal("google"), profile: vGoogleProfile }),
    ),
  },
  returns: v.id("users"),
  handler: (ctx, { method }) =>
    ctx.db.insert("users", method.name === "google" ? { name: method.profile.name } : {}),
});

export const current = query({
  args: {},
  returns: v.union(v.null(), v.object({ id: v.id("users"), label: v.string() })),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const user = await ctx.db.get("users", userId);
    if (!user) return null;
    const email = await ctx.runQuery(components.authEmail.verifiedEmails.getPrimaryEmail, { userId });
    return { id: userId, label: user.name ?? email ?? "Google account" };
  },
});
