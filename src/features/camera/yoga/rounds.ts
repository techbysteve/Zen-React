import { roundMs } from "../../movements/levels";

const graceMs = 2_000;

export type YogaHold = {
  rounds: number;
  partialMs: number;
  lastValidAt?: number;
  interruptedAt?: number;
};

export const initialHold: YogaHold = { rounds: 0, partialMs: 0 };

export function updateHold(hold: YogaHold, valid: boolean, now: number): YogaHold {
  const expired = hold.interruptedAt !== undefined && now - hold.interruptedAt > graceMs;
  const partialMs = expired ? 0 : hold.partialMs;

  if (!valid) {
    return {
      rounds: hold.rounds,
      partialMs,
      interruptedAt: hold.interruptedAt ?? now,
    };
  }

  // Only consecutive valid frames contribute time. The first frame back
  // starts a new interval even when the unfinished round survives.
  const elapsed = partialMs + (now - (hold.lastValidAt ?? now));
  return {
    rounds: hold.rounds + Math.floor(elapsed / roundMs),
    partialMs: elapsed % roundMs,
    lastValidAt: now,
  };
}
