import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { CameraView } from "../../camera/CameraView";
import type { YogaPose } from "../../movements/catalog";
import type { YogaFeedback } from "../../yoga/detector";
import { initialHold, roundMs, updateHold } from "../../yoga/rounds";
import { LessonView, type LessonControls } from "./LessonView";

const messages = {
  holding: "Great form! Keep holding.",
  almost: "Almost there. Match the reference a little closer.",
  adjust: "Adjust your pose to match the reference.",
};

export default function YogaLesson({ pose, sequence, onComplete }: LessonControls & { pose: YogaPose }) {
  const { difficulty } = pose;
  const hold = useRef(initialHold);
  useLayoutEffect(() => { hold.current = initialHold; }, [pose]);

  const [feedback, setFeedback] = useState<YogaFeedback | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [rounds, setRounds] = useState(0);

  const loadDetector = useCallback(async (signal: AbortSignal) => {
    const { loadYogaDetector } = await import("../../yoga/detector");
    signal.throwIfAborted();
    return loadYogaDetector(difficulty, signal);
  }, [difficulty]);

  function onFrame(result: YogaFeedback | null, timestamp: number) {
    const next = updateHold(hold.current, result === "holding", timestamp);
    hold.current = next;
    if (sequence && next.rounds >= sequence.target) {
      onComplete(sequence.target);
      setFeedback(null);
      setSeconds(0);
      setRounds(0);
      return;
    }
    setFeedback(result);
    setSeconds(Math.floor(next.partialMs / 1000));
    setRounds(next.rounds);
  }

  return (
    <LessonView
      sequence={sequence}
      onComplete={onComplete}
      movement={pose}
      count={rounds}
      positive={feedback === "holding"}
      feedback={feedback ? messages[feedback] : "Keep your whole body in the camera view."}
      timer={
        <div>
          <p className="text-sm font-bold">Hold time</p>
          <p role="timer" className="text-2xl font-extrabold tabular-nums">{seconds} / {roundMs / 1000} s</p>
        </div>
      }
    >
      <CameraView target={pose.classIndex} loadDetector={loadDetector} onFrame={onFrame} />
    </LessonView>
  );
}
