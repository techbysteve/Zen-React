import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { CameraView } from "../CameraView";
import type { YogaPose } from "../../movements/catalog";
import type { YogaFeedback } from "./detector";
import { roundMs } from "../../movements/levels";
import { initialHold, updateHold } from "./rounds";
import { MovementView, type MovementControls } from "../MovementView";

const messages = {
  holding: "Great form! Keep holding.",
  almost: "Almost there. Match the reference a little closer.",
  adjust: "Adjust your pose to match the reference.",
};

export default function YogaTracker({ pose, onEarn, ...controls }: MovementControls & { pose: YogaPose }) {
  const { difficulty } = pose;
  const hold = useRef(initialHold);

  const [feedback, setFeedback] = useState<YogaFeedback | null>(null);
  const [seconds, setSeconds] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: Changing poses resets the unfinished hold.
  useLayoutEffect(() => {
    hold.current = initialHold;
    setSeconds(0);
    setFeedback(null);
  }, [pose]);

  const loadDetector = useCallback(
    async (signal: AbortSignal) => {
      const { loadYogaDetector } = await import("./detector");
      signal.throwIfAborted();
      return loadYogaDetector(difficulty, signal);
    },
    [difficulty],
  );

  function onFrame(result: YogaFeedback | null, timestamp: number) {
    const next = updateHold(hold.current, result === "holding", timestamp);
    const earned = next.rounds - hold.current.rounds;
    hold.current = next;
    if (earned) onEarn(earned);
    setFeedback(result);
    setSeconds(Math.floor(next.partialMs / 1000));
  }

  return (
    <MovementView
      {...controls}
      movement={pose}
      positive={feedback === "holding"}
      feedback={feedback ? messages[feedback] : "Keep your whole body in the camera view."}
      timer={
        <div>
          <p className="text-sm font-bold">Hold time</p>
          <p role="timer" className="text-2xl font-extrabold tabular-nums">
            {seconds} / {roundMs / 1000} s
          </p>
        </div>
      }
    >
      <CameraView target={pose.classIndex} loadDetector={loadDetector} onFrame={onFrame} />
    </MovementView>
  );
}
