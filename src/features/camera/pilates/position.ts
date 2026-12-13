import type { JointAngle } from "../../movements/catalog";

type Point = { x: number; y: number; z?: number };
export type PilatesPosition = "start" | "moving" | "target";

function jointDegrees(
  points: readonly Point[] | undefined,
  [first, joint, last]: JointAngle["landmarks"],
): number | null {
  const a = points?.[first];
  const b = points?.[joint];
  const c = points?.[last];
  if (!a || !b || !c) return null;

  // Use the interior angle in world space. A knee bending toward the camera
  // can look straight in the image plane.
  const ax = a.x - b.x;
  const ay = a.y - b.y;
  const az = (a.z ?? 0) - (b.z ?? 0);
  const cx = c.x - b.x;
  const cy = c.y - b.y;
  const cz = (c.z ?? 0) - (b.z ?? 0);
  const cross = Math.hypot(ay * cz - az * cy, az * cx - ax * cz, ax * cy - ay * cx);
  const dot = ax * cx + ay * cy + az * cz;
  if (cross === 0 && dot === 0) return null;
  const degrees = (Math.atan2(cross, dot) * 180) / Math.PI;
  return Number.isFinite(degrees) ? degrees : null;
}

export function pilatesPosition(
  points: readonly Point[] | undefined,
  { landmarks, low, high, direction, targetBend }: JointAngle,
): PilatesPosition | null {
  const angle = jointDegrees(points, landmarks);
  if (angle === null) return null;
  if (direction === "increasing") {
    // Standing with the knee directly below the hip starts a Side Lunge at 90°.
    if (angle <= low) return "start";
    if (angle <= high) return "moving";
  } else {
    if (angle > high) return "start";
    if (angle >= low) return "moving";
  }
  if (targetBend) {
    const bend = jointDegrees(points, targetBend.landmarks);
    if (bend === null) return null;
    if (bend >= targetBend.below) return "moving";
  }
  return "target";
}
