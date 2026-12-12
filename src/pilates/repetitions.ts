import type { PilatesPosition } from "./position";

type Progress = {
  phase: "untracked" | "waiting" | "ready" | "counted";
  repetitions: number;
};

export const initialProgress: Progress = { phase: "untracked", repetitions: 0 };

export function updateRepetitions(progress: Progress, position: PilatesPosition | null): Progress {
  const { phase, repetitions } = progress;
  if (position === "target" && phase === "ready") {
    return { phase: "counted", repetitions: repetitions + 1 };
  }

  // An intermediate angle preserves a start. Losing tracking invalidates it.
  if (position === "moving" && phase === "ready") return progress;
  if (position === "target" && phase === "counted") return progress;
  const next = position === null ? "untracked" : position === "start" ? "ready" : "waiting";
  return phase === next ? progress : { phase: next, repetitions };
}
