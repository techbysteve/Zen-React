import { useEffect, type RefObject } from "react";
import type Webcam from "react-webcam";
import { Pose, POSE_CONNECTIONS, type Results } from "@mediapipe/pose";
import { drawConnectors, drawLandmarks } from "@mediapipe/drawing_utils";
import type { JointAngle } from "../movements/catalog";

// Keep the legacy detector's landmark order and signed angle convention.
export function pilatesPosition(
  points: Results["poseWorldLandmarks"],
  { landmarks: [first, joint, last], startAbove, targetBelow }: JointAngle,
) {
  const a = points?.[first];
  const b = points?.[joint];
  const c = points?.[last];
  if (!a || !b || !c) return;

  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  const degrees = (radians * 180) / Math.PI;
  const angle = degrees > 180 ? 360 - degrees : degrees;
  if (angle > startAbove) return "start";
  if (angle < targetBelow) return "target";
}

export function drawPilatesOverlay(context: CanvasRenderingContext2D, results: Results) {
  drawConnectors(context, results.poseLandmarks, POSE_CONNECTIONS, {
    color: "#ff5500",
    lineWidth: 4,
  });
  drawLandmarks(context, results.poseLandmarks, { color: "#42ff52", lineWidth: 2 });
}

export function usePilatesCamera(
  webcam: RefObject<Webcam | null>,
  onResults: (results: Results) => void,
) {
  // The legacy counters keep their state in the initial results callback.
  useEffect(() => {
    const video = webcam.current?.video;
    if (video) return startPilatesCamera(video, onResults);
  }, []);
}

// The old navbar reloaded the document to end detection. Reuse React Webcam's
// stream so it releases the camera on client-side navigation as well.
function startPilatesCamera(video: HTMLVideoElement, onResults: (results: Results) => void) {
  const pose = new Pose({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
  });
  pose.setOptions({
    modelComplexity: 1,
    smoothLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });

  let active = true;
  pose.onResults((results) => {
    if (active) onResults(results);
  });

  let lastTime = -1;
  let processing = false;
  async function detect() {
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && lastTime !== video.currentTime) {
      lastTime = video.currentTime;
      processing = true;
      try {
        await pose.send({ image: video });
      } catch (error) {
        console.error("Pilates detection failed", error);
        return;
      } finally {
        processing = false;
        if (!active) void pose.close();
      }
    }
    if (active) frame = requestAnimationFrame(detect);
  }

  let frame = requestAnimationFrame(detect);
  return () => {
    active = false;
    cancelAnimationFrame(frame);
    if (!processing) void pose.close();
  };
}
