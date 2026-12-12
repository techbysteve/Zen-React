import { useState } from "react";
import { CameraView } from "../../camera/CameraView";
import { rightCurl } from "../../movements/catalog";
import type { PilatesPosition } from "../../pilates/position";
import { initialProgress, updateRepetitions } from "../../pilates/repetitions";
import { IndividualLesson } from "./IndividualLesson";

async function loadDetector(signal: AbortSignal) {
  const { loadPilatesDetector } = await import("../../pilates/detector");
  return loadPilatesDetector(rightCurl.angle, signal);
}

const messages = {
  untracked: "Keep your right shoulder, elbow, and wrist in view.",
  waiting: "Lower your right hand to your side to start a curl.",
  ready: "Curl your right hand toward your shoulder.",
  counted: "Repetition counted! Slowly lower your hand for the next curl.",
};

export default function RightCurlLesson() {
  const [progress, setProgress] = useState(initialProgress);

  function onFrame(position: PilatesPosition | null) {
    setProgress((current) => updateRepetitions(current, position));
  }

  return (
    <IndividualLesson
      movement={rightCurl}
      count={progress.repetitions}
      positive={progress.phase === "counted"}
      feedback={messages[progress.phase]}
    >
      <CameraView loadDetector={loadDetector} onFrame={onFrame} />
    </IndividualLesson>
  );
}
