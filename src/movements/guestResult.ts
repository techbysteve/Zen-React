import { useSyncExternalStore } from "react";
import type { FunctionArgs } from "convex/server";
import type { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import type { SessionSummary } from "../pages/Practice/session";
import { movements } from "./catalog";
import { saveProgress, type SaveStatus } from "./saveProgress";

export type LessonCompletion = FunctionArgs<typeof api.learn.save>["completion"];
export type ActivityResult =
  | { completion: LessonCompletion; stepTimes: number[] }
  | { summary: SessionSummary };

export type GuestResult = {
  result: ActivityResult;
  submittedBy?: Id<"users">;
  status?: Exclude<SaveStatus, "saved">;
  memoryOnly?: boolean;
};

const key = "zen.guestResult.v1";

function validDate(value: number) {
  return Number.isSafeInteger(value) && value >= 0 && Number.isFinite(new Date(value).getTime());
}

// Check stored data before using it for display. Convex validates the full
// submission, including the sequence order and targets, on save.
function validResult(result: ActivityResult) {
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

function restore(): GuestResult | undefined {
  try {
    const stored = sessionStorage.getItem(key);
    if (!stored) return;
    const { result, submittedBy } = JSON.parse(stored);
    if (validResult(result) && (submittedBy === undefined || typeof submittedBy === "string")) {
      // A redirect can interrupt confirmation. Never resume a write automatically.
      return { result, submittedBy, status: submittedBy ? "failed" : undefined };
    }
  } catch {
    // The browser may block storage or contain an unreadable result.
  }
  clearStorage();
}

// Share in-flight status across route changes, including account switches.
let current = restore();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useGuestResult() {
  return useSyncExternalStore(subscribe, () => current);
}

function clearStorage() {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Storage is optional for guest activities.
  }
}

function publish(next?: GuestResult) {
  if (next) {
    try {
      const { result, submittedBy } = next;
      sessionStorage.setItem(key, JSON.stringify({ result, submittedBy }));
    } catch {
      // Don't leave a stale result behind if overwriting it failed.
      clearStorage();
      next = { ...next, memoryOnly: true };
    }
  } else {
    clearStorage();
  }
  current = next;
  listeners.forEach(listener => listener());
}

export function keepGuestResult(result: ActivityResult) {
  publish({ result });
}

export function discardGuestResult() {
  publish(undefined);
}

export async function saveGuestResult(guest: GuestResult, accountId: Id<"users">, save: () => Promise<null>) {
  if (current !== guest || guest.status === "saving" || (guest.submittedBy && guest.submittedBy !== accountId)) return;
  // Once a request might have reached Convex, retries must use the same account and ID.
  const status = await saveProgress(() => {
    publish({ ...guest, submittedBy: accountId, status: "saving" });
    return save();
  });
  if (current?.result !== guest.result) return;
  if (status === "saved") discardGuestResult();
  else publish({ ...current, status });
}
