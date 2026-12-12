import type { JointAngle } from "../movements/catalog";

type Point = { x: number; y: number };
export type PilatesPosition = "start" | "moving" | "target";

export function pilatesPosition(
  points: readonly Point[] | undefined,
  { landmarks: [first, joint, last], low, high, direction }: JointAngle,
): PilatesPosition | null {
  const a = points?.[first];
  const b = points?.[joint];
  const c = points?.[last];
  if (!a || !b || !c) return null;

  // Measure the interior angle so crossing atan2's ±180° boundary mid-curl
  // cannot turn a partially bent arm into a negative angle below the target.
  const ax = a.x - b.x;
  const ay = a.y - b.y;
  const cx = c.x - b.x;
  const cy = c.y - b.y;
  if ((ax === 0 && ay === 0) || (cx === 0 && cy === 0)) return null;
  const cross = ax * cy - ay * cx;
  const dot = ax * cx + ay * cy;
  const angle = Math.atan2(Math.abs(cross), dot) * 180 / Math.PI;
  if (!Number.isFinite(angle)) return null;
  if (direction === "increasing") {
    // Standing with the knee directly below the hip starts a Side Lunge at 90°.
    if (angle <= low) return "start";
    if (angle > high) return "target";
  } else {
    if (angle > high) return "start";
    if (angle < low) return "target";
  }
  return "moving";
}
