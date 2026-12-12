import { useState } from "react";
import type { Movement, MovementId } from "../../movements/catalog";

export type PracticeSession = {
  movement: Movement;
  startedAt: number;
  finishedAt?: number;
  totals: Partial<Record<MovementId, number>>;
};

// Keep one session across in-app navigation. Leaving Practice unmounts the
// camera and discards only the unfinished hold or repetition.
export function usePracticeSession(accountId?: string) {
  const [session, setSession] = useState<PracticeSession>();
  const [owner, setOwner] = useState(accountId);
  if (owner !== accountId) {
    if (owner) setSession(undefined);
    setOwner(accountId);
  }

  function start(movement: Movement) {
    const startedAt = Date.now();
    setSession((current) => current ?? { movement, startedAt, totals: { [movement.id]: 0 } });
  }

  function select(movement: Movement) {
    setSession((current) => {
      if (!current || current.finishedAt !== undefined || current.movement.discipline !== movement.discipline) {
        return current;
      }
      const totals = { ...current.totals };
      totals[movement.id] ??= 0;
      return { ...current, movement, totals };
    });
  }

  function earn(amount: number) {
    setSession((current) => {
      if (!current || current.finishedAt !== undefined || current.movement !== session?.movement) return current;
      const id = current.movement.id;
      return { ...current, totals: { ...current.totals, [id]: (current.totals[id] ?? 0) + amount } };
    });
  }

  function finish() {
    const finishedAt = Date.now();
    setSession((current) => current && current.finishedAt === undefined ? { ...current, finishedAt } : current);
  }

  function reset() {
    setSession((current) => current?.finishedAt !== undefined ? undefined : current);
  }

  return { session, start, select, earn, finish, reset };
}
