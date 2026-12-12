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
    `https://raw.githubusercontent.com/techbysteve/Zen-Movenet/master/${difficulty}/model/model.json`,
  );
}
