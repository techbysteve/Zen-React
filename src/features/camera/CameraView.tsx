import { useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button } from "../../shared/ui/button";
import { Loader } from "../../shared/ui/loader";

type Detector<Target, Result> = {
  detect: (video: HTMLVideoElement, target: Target) => Promise<Result | null>;
  dispose: () => void;
};

type CameraProps<Target, Result> = {
  target: Target;
  loadDetector: (signal: AbortSignal) => Promise<Detector<Target, Result>>;
  onFrame: (result: Result | null, timestamp: number) => void;
};

const errors = {
  permission: "Camera access is blocked. Allow access in your browser settings and try again.",
  camera: "Camera unavailable. Check that it’s connected and free to use.",
  model: "Live feedback couldn’t start or stopped working. Check your connection and try again.",
};

type Status = "requesting" | "loading" | "ready" | keyof typeof errors;

function stopTracks(stream: MediaStream) {
  for (const track of stream.getTracks()) track.stop();
}

export function CameraView<Target, Result>({ target, loadDetector, onFrame }: CameraProps<Target, Result>) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<Status>("requesting");
  const [attempt, setAttempt] = useState(0);
  // Returning to the same movement must not accept an earlier in-flight frame.
  const selection = useMemo(() => ({ target }), [target]);
  const currentSelection = useEffectEvent(() => selection);
  const report = useEffectEvent(onFrame);

  // Release the camera even when Suspense hides the route before it unmounts.
  // biome-ignore lint/correctness/useExhaustiveDependencies: Incrementing attempt restarts the camera after a failure.
  useLayoutEffect(() => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const controller = new AbortController();
    const { signal } = controller;
    let stream: MediaStream | undefined;
    let track: MediaStreamTrack;
    let detector: Detector<Target, Result> | undefined;
    let processing = false;
    let frame: number;
    let lastVideoTime = -1;
    let lastFrameAt = -1;
    let interruptedAt = -1;

    function stop() {
      controller.abort();
      cancelAnimationFrame(frame);
      if (stream) stopTracks(stream);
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
      if (document.hidden || video.paused || video.readyState < 2 || track.muted) {
        interrupt();
      } else if (video.currentTime === lastVideoTime) {
        // A frozen stream may never emit "waiting". Allow normal frame spacing,
        // then pause from the last fresh frame, even on a silent stall.
        if (now - lastFrameAt >= 500) {
          if (lastFrameAt > interruptedAt) report(null, lastFrameAt);
          interrupt();
        }
      } else {
        lastVideoTime = video.currentTime;
        lastFrameAt = now;
        processing = true;
        try {
          const frameSelection = currentSelection();
          const result = await detector.detect(video, frameSelection.target);
          if (!signal.aborted && now > interruptedAt && frameSelection === currentSelection()) {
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
      interrupt();
      setStatus("requesting");
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
        if (signal.aborted) {
          stopTracks(stream);
          return;
        }
        [track] = stream.getVideoTracks();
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

    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) interrupt();
      },
      { signal },
    );
    video.addEventListener("waiting", interrupt, { signal });
    video.addEventListener("pause", interrupt, { signal });
    window.addEventListener("pagehide", () => fail("camera"), { signal });
    void start();
    return () => {
      if (signal.aborted) return;
      // Practice can pause the camera while keeping the tracker mounted.
      interrupt();
      stop();
    };
  }, [loadDetector, attempt]);

  return (
    <div className="relative grid aspect-4/3 max-h-[52dvh] w-full place-items-center overflow-hidden rounded-3xl bg-ink text-white">
      <video
        ref={videoRef}
        muted
        playsInline
        aria-label="Live camera"
        className="absolute size-full -scale-x-100 object-contain"
      />
      {status !== "ready" && (
        <div className="relative max-w-sm rounded-2xl bg-ink/90 p-5 text-center">
          {status === "requesting" || status === "loading" ? (
            <Loader variant="inverse">
              {status === "requesting" ? "Allow camera access to start." : "Loading live feedback…"}
            </Loader>
          ) : (
            <>
              <p role="alert">{errors[status]}</p>
              <Button variant="accent" className="mt-3" onClick={() => setAttempt(attempt + 1)}>
                Try again
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
