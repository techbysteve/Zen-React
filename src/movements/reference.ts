import { PilatesImages } from "../pilatesposedata/PilatesImages";
import { PilatesInstructions } from "../pilatesposedata/PilatesInstructions";
import { YogaImages } from "../yogaposedata/YogaImages";
import { YogaInstructions } from "../yogaposedata/YogaInstructions";
import type { Movement } from "./catalog";

export function movementReference(movement: Movement) {
  if (movement.discipline === "Yoga") {
    return { image: YogaImages[movement.key], instructions: YogaInstructions[movement.key][0] };
  }
  return { image: PilatesImages[movement.name], instructions: PilatesInstructions[movement.name][0] };
}
