import type { JointAngle } from "../movements/catalog";

type Point = { x: number; y: number };
export type PilatesPosition = "start" | "moving" | "target";

// Both Pose and Pose Landmarker supply world coordinates. Keep the legacy
// landmark order and signed angle convention for each exercise.
export function pilatesPosition(
  points: readonly Point[] | undefined,
  { landmarks: [first, joint, last], startAbove, targetBelow }: JointAngle,
): PilatesPosition | null {
  const a = points?.[first];
  const b = points?.[joint];
  const c = points?.[last];
  if (!a || !b || !c) return null;
  if ((a.x === b.x && a.y === b.y) || (c.x === b.x && c.y === b.y)) return null;

  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  const degrees = (radians * 180) / Math.PI;
  if (!Number.isFinite(degrees)) return null;
  const angle = degrees > 180 ? 360 - degrees : degrees;
  if (angle > startAbove) return "start";
  if (angle < targetBelow) return "target";
  return "moving";
}
