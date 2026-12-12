import { useRef, useState } from "react";
import { CameraView } from "../../camera/CameraView";
import { movements } from "../../movements/catalog";
import type { YogaFeedback } from "../../yoga/detector";
import { initialHold, roundMs, updateHold } from "../../yoga/rounds";
import { IndividualLesson } from "./IndividualLesson";

const chair = movements.find((movement) => movement.id === "yoga-chair")!;

async function loadDetector(signal: AbortSignal) {
  const { loadYogaDetector } = await import("../../yoga/detector");
  signal.throwIfAborted();
  return loadYogaDetector(chair, signal);
}

const messages = {
  holding: "Great form! Keep holding.",
  almost: "Almost there. Match the reference a little closer.",
  adjust: "Adjust your pose to match the reference.",
};

export default function ChairPoseLesson() {
  const hold = useRef(initialHold);
  const [feedback, setFeedback] = useState<YogaFeedback | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [rounds, setRounds] = useState(0);

  function onFrame(result: YogaFeedback | null, timestamp: number) {
    hold.current = updateHold(hold.current, result === "holding", timestamp);
    setFeedback(result);
    setSeconds(Math.floor(hold.current.partialMs / 1000));
    setRounds(hold.current.rounds);
  }

  return (
    <IndividualLesson
      movement={chair}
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
      <CameraView loadDetector={loadDetector} onFrame={onFrame} />
    </IndividualLesson>
  );
}
