import type { FunctionArgs } from "convex/server";
import type { api } from "../../../convex/_generated/api";

export type SessionSummary = FunctionArgs<typeof api.practice.save>["summary"];
export type LessonCompletion = FunctionArgs<typeof api.learn.save>["completion"];
export type ActivityResult =
  | { completion: LessonCompletion; stepTimes: number[] }
  | { summary: SessionSummary };
