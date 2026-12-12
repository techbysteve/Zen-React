import { PoseLandmarker } from "@mediapipe/tasks-vision";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
import type { JointAngle } from "../movements/catalog";
import { pilatesPosition } from "./position";

const modelUrl = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task";

export async function loadPilatesDetector(angle: JointAngle, signal: AbortSignal) {
  const required = angle.targetBend
    ? [...new Set([...angle.landmarks, ...angle.targetBend.landmarks])]
    : angle.landmarks;
  const response = await fetch(modelUrl, { signal });
  if (!response.ok) throw new Error("Could not load the Pilates model");
  const modelAssetBuffer = new Uint8Array(await response.arrayBuffer());
  signal.throwIfAborted();
  const detector = await PoseLandmarker.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    { baseOptions: { modelAssetBuffer }, runningMode: "VIDEO" },
  );

  return {
    async detect(video: HTMLVideoElement) {
      const result = detector.detectForVideo(video, performance.now());
      try {
        const points = result.worldLandmarks[0];
        // MediaPipe can estimate coordinates even when a joint is out of view.
        if (!points || !required.every((index) => points[index]?.visibility >= 0.5)) return null;
        return pilatesPosition(points, angle);
      } finally {
        result.close();
      }
    },
    dispose() {
      detector.close();
    },
  };
}
