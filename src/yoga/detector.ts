import type { Keypoint } from "@tensorflow-models/pose-detection";
import { tidy, type LayersModel } from "@tensorflow/tfjs";
import type { Movement } from "../movements/catalog";
import { landmarks_to_embedding } from "../tflib/FeatureVectorExtractor";
import { createMoveNet, loadYogaClassifier } from "./models";

type YogaPose = Extract<Movement, { discipline: "Yoga" }>;
export type YogaFeedback = "holding" | "almost" | "adjust";

function classify(points: Keypoint[], classifier: LayersModel, classIndex: number): YogaFeedback | null {
  if (points.length !== 17 || points.filter(({ score }) => (score ?? 0) > 0.4).length < 13) {
    return null;
  }

  const confidence = tidy(() => {
    // Keep all 17 points in MoveNet order, including low-confidence ones.
    const input = landmarks_to_embedding(points.map(({ x, y }) => [x, y]));
    const scores = classifier.predict(input);
    if (Array.isArray(scores) || scores.size !== 6) {
      throw new Error("Unexpected Yoga classifier outputs");
    }
    return scores.dataSync()[classIndex];
  });

  if (!Number.isFinite(confidence)) throw new Error("Invalid Yoga classifier score");
  if (confidence > 0.97) return "holding";
  return confidence > 0.75 ? "almost" : "adjust";
}

export async function loadYogaDetector(pose: YogaPose, signal: AbortSignal) {
  const detector = await createMoveNet();
  try {
    signal.throwIfAborted();
    const classifier = await loadYogaClassifier(pose.difficulty);
    return {
      async detect(video: HTMLVideoElement) {
        const [person] = await detector.estimatePoses(video);
        if (signal.aborted || !person) return null;
        return classify(person.keypoints, classifier, pose.classIndex);
      },
      dispose() {
        detector.dispose();
        classifier.dispose();
      },
    };
  } catch (error) {
    detector.dispose();
    throw error;
  }
}
