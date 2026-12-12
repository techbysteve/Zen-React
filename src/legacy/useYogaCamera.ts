import type { PoseDetector } from "@tensorflow-models/pose-detection";
import type { LayersModel } from "@tensorflow/tfjs";
import { useEffect, useEffectEvent, useState } from "react";
import { createMoveNet, loadYogaClassifier } from "../yoga/models";

// Keep the detection loop and its models scoped to the mounted activity,
// including when sign-out happens during a model download or a frame.
export function useYogaCamera(
  difficulty: "Beginner" | "Intermediate" | "Advanced",
  detectPose: (detector: PoseDetector, classifier: LayersModel) => Promise<void>,
) {
  const [loading, setLoading] = useState(true);
  const detect = useEffectEvent(detectPose);

  useEffect(() => {
    let active = true;
    let interval: number | undefined;
    let detector: PoseDetector | undefined;
    let classifier: LayersModel | undefined;
    let processing = false;

    function release() {
      detector?.dispose();
      classifier?.dispose();
    }

    async function start() {
      detector = await createMoveNet();
      if (!active) return detector.dispose();
      classifier = await loadYogaClassifier(difficulty);
      if (!active) return classifier.dispose();
      setLoading(false);
      interval = window.setInterval(async () => {
        if (processing || !detector || !classifier) return;
        processing = true;
        try {
          await detect(detector, classifier);
        } finally {
          processing = false;
          if (!active) release();
        }
      }, 100);
    }

    void start();
    return () => {
      active = false;
      window.clearInterval(interval);
      if (!processing) release();
    };
  }, [difficulty]);

  return loading;
}
