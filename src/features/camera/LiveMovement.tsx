import type { Movement } from "../movements/catalog";
import type { MovementControls } from "./MovementView";
import PilatesTracker from "./pilates/PilatesTracker";
import YogaTracker from "./yoga/YogaTracker";

export function LiveMovement({ movement, ...controls }: MovementControls & { movement: Movement }) {
  return movement.discipline === "Yoga" ? (
    <YogaTracker pose={movement} {...controls} />
  ) : (
    <PilatesTracker exercise={movement} {...controls} />
  );
}
