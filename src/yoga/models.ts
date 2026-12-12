import { createDetector, movenet, SupportedModels } from "@tensorflow-models/pose-detection";
import { loadLayersModel } from "@tensorflow/tfjs";
import type { Difficulty } from "../movements/catalog";

export function createMoveNet() {
  return createDetector(SupportedModels.MoveNet, {
    modelType: movenet.modelType.SINGLEPOSE_THUNDER,
  });
}

export function loadYogaClassifier(difficulty: Difficulty) {
  return loadLayersModel(
    `https://raw.githubusercontent.com/Maverick-2000/Zen-Movenet/master/${difficulty}/model/model.json`,
  );
}
