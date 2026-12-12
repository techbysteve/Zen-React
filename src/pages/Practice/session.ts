import { useState } from "react";
import type { FunctionArgs } from "convex/server";
import type { api } from "../../../convex/_generated/api";
import type { Movement, MovementId } from "../../movements/catalog";

type SessionSummary = FunctionArgs<typeof api.practice.save>;
export type SavePractice = (summary: SessionSummary) => Promise<null>;
type SaveStatus = "saving" | "saved" | "failed";

type PracticeSession = {
  sessionId: string;
  startedSignedIn: boolean;
  movement: Movement;
  startedAt: number;
  summary?: SessionSummary;
  saveStatus?: SaveStatus;
  totals: Partial<Record<MovementId, number>>;
};

// Keep one session across in-app navigation. Leaving Practice unmounts the
// camera and discards only the unfinished hold or repetition.
export function usePracticeSession(accountId?: string, savePractice?: SavePractice) {
  const [session, setSession] = useState<PracticeSession>();
  const [owner, setOwner] = useState(accountId);
  if (owner !== accountId) {
    if (owner) setSession(undefined);
    setOwner(accountId);
  }

  function start(movement: Movement) {
    const sessionId = crypto.randomUUID();
    const startedAt = Date.now();
    setSession((current) => current ?? {
      sessionId, startedAt, startedSignedIn: !!accountId, movement, totals: { [movement.id]: 0 },
    });
  }

  function select(movement: Movement) {
    setSession((current) => {
      if (!current || current.summary !== undefined || current.movement.discipline !== movement.discipline) {
        return current;
      }
      const totals = { ...current.totals };
      totals[movement.id] ??= 0;
      return { ...current, movement, totals };
    });
  }

  function earn(amount: number) {
    setSession((current) => {
      if (!current || current.summary !== undefined || current.movement !== session?.movement) return current;
      const id = current.movement.id;
      return { ...current, totals: { ...current.totals, [id]: (current.totals[id] ?? 0) + amount } };
    });
  }

  async function save(summary: SessionSummary) {
    if (!accountId || !savePractice) return;

    function setStatus(saveStatus: SaveStatus) {
      setSession((current) => current?.sessionId === summary.sessionId ? { ...current, saveStatus } : current);
    }

    if (!navigator.onLine) {
      setStatus("failed");
      return;
    }
    setStatus("saving");
    try {
      await savePractice(summary);
      setStatus("saved");
    } catch {
      setStatus("failed");
    }
  }

  function finish() {
    if (!session || session.summary !== undefined) return;
    const { sessionId, startedAt, movement, totals } = session;
    const durationMs = Math.max(0, Date.now() - startedAt);
    const summary = { sessionId, startedAt, durationMs, discipline: movement.discipline, totals };
    setSession({ ...session, summary });
    if (session.startedSignedIn) void save(summary);
  }

  function retry() {
    if (session?.summary && session.saveStatus === "failed") void save(session.summary);
  }

  function reset() {
    setSession((current) => current?.summary !== undefined && current.saveStatus !== "saving" ? undefined : current);
  }

  return { session, start, select, earn, finish, retry, reset };
}
