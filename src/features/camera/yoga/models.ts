// The package entry point also loads the obsolete MediaPipe Pose runtime.
import { SINGLEPOSE_THUNDER } from "@tensorflow-models/pose-detection/dist/movenet/constants";
import { load } from "@tensorflow-models/pose-detection/dist/movenet/detector";
import { loadLayersModel } from "@tensorflow/tfjs";
import type { Difficulty } from "../../movements/levels";

export function createMoveNet() {
  return load({ modelType: SINGLEPOSE_THUNDER });
}

export function loadYogaClassifier(difficulty: Difficulty) {
  return loadLayersModel(
    `https://raw.githubusercontent.com/techbysteve/Zen-Movenet/master/${difficulty}/model/model.json`,
  );
}
