import { Pose, type Results } from "@mediapipe/pose";

// The old navbar reloaded the document to end detection. Reuse React Webcam's
// stream so it releases the camera on client-side navigation as well.
export function startPilatesCamera(video: HTMLVideoElement, onResults: (results: Results) => void) {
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
  let pending: Promise<void> | undefined;
  async function detect() {
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && lastTime !== video.currentTime) {
      lastTime = video.currentTime;
      pending = pose.send({ image: video });
      try {
        await pending;
      } catch (error) {
        console.error("Pilates detection failed", error);
        return;
      }
    }
    if (active) frame = requestAnimationFrame(detect);
  }

  let frame = requestAnimationFrame(detect);
  return () => {
    active = false;
    cancelAnimationFrame(frame);
    void Promise.resolve(pending).catch(() => {}).then(() => pose.close());
  };
}
