import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "../components/ui/button";

export type Detector<Result> = {
  detect: (video: HTMLVideoElement) => Promise<Result | null>;
  dispose: () => void;
};

type CameraProps<Result> = {
  loadDetector: (signal: AbortSignal) => Promise<Detector<Result>>;
  onFrame: (result: Result | null, timestamp: number) => void;
};

const errors = {
  permission: "Camera access is blocked. Allow access in your browser settings and try again.",
  camera: "Camera unavailable. Check that it’s connected and free to use.",
  model: "Live feedback couldn’t start or stopped working. Check your connection and try again.",
};

type Status = "requesting" | "loading" | "ready" | keyof typeof errors;

export function CameraView<Result>({ loadDetector, onFrame }: CameraProps<Result>) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<Status>("requesting");
  const [attempt, setAttempt] = useState(0);
  const report = useEffectEvent(onFrame);

  useEffect(() => {
    const video = videoRef.current!;
    const controller = new AbortController();
    const { signal } = controller;
    let stream: MediaStream | undefined;
    let detector: Detector<Result> | undefined;
    let processing = false;
    let frame: number;
    let lastVideoTime = -1;
    let interruptedAt = -1;

    function stop() {
      controller.abort();
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
      if (!processing) detector?.dispose();
    }

    function interrupt() {
      interruptedAt = performance.now();
      report(null, interruptedAt);
    }

    function fail(reason: keyof typeof errors) {
      if (signal.aborted) return;
      interrupt();
      setStatus(reason);
      stop();
    }

    async function detect(now: number) {
      if (signal.aborted || !detector) return;
      if (document.hidden || video.paused || video.readyState < 2 || stream?.getVideoTracks()[0].muted) {
        interrupt();
      } else if (video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        processing = true;
        try {
          const result = await detector.detect(video);
          if (!signal.aborted && now > interruptedAt) {
            setStatus("ready");
            report(result, now);
          }
        } catch {
          fail("model");
        } finally {
          processing = false;
          if (signal.aborted) detector.dispose();
        }
      }
      if (!signal.aborted) frame = requestAnimationFrame(detect);
    }

    async function start() {
      setStatus("requesting");
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
        if (signal.aborted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        const [track] = stream.getVideoTracks();
        track.addEventListener("ended", () => fail("camera"), { signal });
        track.addEventListener("mute", interrupt, { signal });
        video.srcObject = stream;
        await video.play();
      } catch (error) {
        fail(error instanceof DOMException && error.name === "NotAllowedError" ? "permission" : "camera");
        return;
      }

      if (signal.aborted) return;
      setStatus("loading");
      try {
        detector = await loadDetector(signal);
        if (signal.aborted) return detector.dispose();
        frame = requestAnimationFrame(detect);
      } catch {
        fail("model");
      }
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) interrupt();
    }, { signal });
    video.addEventListener("waiting", interrupt, { signal });
    window.addEventListener("pagehide", () => fail("camera"), { signal });
    void start();
    return () => {
      if (!signal.aborted) stop();
    };
  }, [loadDetector, attempt]);

  return (
    <div className="relative grid aspect-4/3 max-h-[52dvh] w-full place-items-center overflow-hidden rounded-3xl bg-ink text-white">
      <video ref={videoRef} muted playsInline aria-label="Live camera" className="absolute size-full -scale-x-100 object-contain" />
      {status !== "ready" && (
        <div className="relative max-w-sm rounded-2xl bg-ink/90 p-5 text-center">
          {status === "requesting" || status === "loading" ? (
            <p role="status">{status === "requesting" ? "Allow camera access to start." : "Loading live feedback…"}</p>
          ) : (
            <>
              <p role="alert">{errors[status]}</p>
              <Button variant="accent" className="mt-3" onClick={() => setAttempt(attempt + 1)}>Try again</Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
