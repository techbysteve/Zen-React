import { PilatesImages } from "./pilates/PilatesImages";
import { PilatesInstructions } from "./pilates/PilatesInstructions";
import { YogaImages } from "./yoga/YogaImages";
import { YogaInstructions } from "./yoga/YogaInstructions";
import type { Movement } from "./catalog";

export function movementReference(movement: Movement) {
  if (movement.discipline === "Yoga") {
    return { image: YogaImages[movement.key], instructions: YogaInstructions[movement.key] };
  }
  return { image: PilatesImages[movement.name], instructions: PilatesInstructions[movement.name] };
}
