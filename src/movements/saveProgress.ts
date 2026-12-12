import { ConvexError } from "convex/values";

type SaveResult = "saved" | "failed" | { rejection: string };
export type SaveStatus = "saving" | SaveResult;

export async function saveProgress(save: () => Promise<null>): Promise<SaveResult> {
  if (!navigator.onLine) return "failed";
  try {
    await save();
    return "saved";
  } catch (error) {
    // Retry transport errors, but show the reason for a rejected submission.
    return error instanceof ConvexError && typeof error.data === "string"
      ? { rejection: error.data }
      : "failed";
  }
}
