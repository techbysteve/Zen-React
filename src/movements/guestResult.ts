import type { FunctionArgs } from "convex/server";
import type { api } from "../../convex/_generated/api";
import type { SessionSummary } from "../pages/Practice/session";
import { movements } from "./catalog";

export type LessonCompletion = FunctionArgs<typeof api.learn.save>["completion"];
export type GuestResult =
  | { completion: LessonCompletion; stepTimes: number[] }
  | { summary: SessionSummary };

const key = "zen.guestResult.v1";
// Still show the result when the browser blocks storage, but don't promise
// it will survive leaving the page for Google.
let memoryOnly: GuestResult | undefined;

export function keepGuestResult(result: GuestResult) {
  try {
    sessionStorage.setItem(key, JSON.stringify(result));
    memoryOnly = undefined;
  } catch {
    memoryOnly = result;
  }
}

export function canRestoreGuestResult() {
  return !memoryOnly;
}

function validDate(value: number) {
  return Number.isSafeInteger(value) && value >= 0 && Number.isFinite(new Date(value).getTime());
}

// Check stored data before using it for display. Convex validates the full
// submission, including the sequence order and targets, on save.
function validResult(result: GuestResult) {
  if ("summary" in result) {
    const { sessionId, startedAt, durationMs, discipline, totals } = result.summary;
    return typeof sessionId === "string" && validDate(startedAt) && validDate(durationMs) &&
      Object.keys(totals).length > 0 && Object.entries(totals).every(([id, count]) =>
        movements.some(m => m.id === id && m.discipline === discipline) && Number.isSafeInteger(count) && count >= 0);
  }
  const { completion: { completionId, completedAt, kind, results }, stepTimes } = result;
  return typeof completionId === "string" && validDate(completedAt) &&
    (kind === "individual" || kind === "guided") && Array.isArray(results) && results.length > 0 &&
    Array.isArray(stepTimes) && stepTimes.length === results.length && stepTimes.every(validDate) &&
    results.every(({ movementId, count }) =>
      movements.some(m => m.id === movementId) && Number.isSafeInteger(count) && count > 0);
}

export function readGuestResult(): GuestResult | undefined {
  if (memoryOnly) return memoryOnly;
  try {
    const stored = sessionStorage.getItem(key);
    if (!stored) return;
    const result = JSON.parse(stored);
    if (validResult(result)) return result;
  } catch {
    // Storage can be unavailable or contain an unreadable result.
  }
  discardGuestResult();
}

function resultId(result: GuestResult) {
  return "summary" in result ? result.summary.sessionId : result.completion.completionId;
}

export function discardGuestResult(saved?: GuestResult) {
  // A slow save may resolve after the guest has finished another activity.
  if (saved) {
    const current = readGuestResult();
    if (!current || resultId(current) !== resultId(saved)) return;
  }
  memoryOnly = undefined;
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Guest activities are also available when storage is disabled.
  }
}
