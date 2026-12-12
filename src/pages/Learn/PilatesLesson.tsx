import { useLayoutEffect, useRef, useState } from "react";
import { CameraView } from "../../camera/CameraView";
import type { PilatesExercise } from "../../movements/catalog";
import type { PilatesPosition } from "../../pilates/position";
import { initialProgress, updateRepetitions } from "../../pilates/repetitions";
import { LessonView, type LessonControls } from "./LessonView";

function curlCues(side: "left" | "right") {
  return {
    untracked: `Keep your ${side} shoulder, elbow, and wrist in view.`,
    waiting: `Lower your ${side} hand to your side.`,
    ready: `Curl your ${side} hand toward your shoulder.`,
  };
}

const legInView = "Keep your left hip, knee, and ankle in view.";
const cues = {
  "pilates-right-curl": curlCues("right"),
  "pilates-left-curl": curlCues("left"),
  "pilates-lateral-raise": {
    untracked: "Keep your left elbow, shoulder, and hip in view.",
    waiting: "Lower your arms to your sides.",
    ready: "Raise your arms out to the sides until your elbows reach shoulder height.",
  },
  "pilates-lunges": {
    untracked: legInView,
    waiting: "Stand tall with your feet hip-width apart.",
    ready: "Step forward and bend both knees into a lunge.",
  },
  "pilates-side-lunge": {
    untracked: "Keep both hips, both knees, and your left ankle in view.",
    waiting: "Stand tall with your feet together.",
    ready: "Step out to the left and bend your left knee, keeping your right leg straight.",
  },
  "pilates-squats": {
    untracked: legInView,
    waiting: "Stand tall with your feet just wider than your hips.",
    ready: "Push your hips back and bend your knees into a squat.",
  },
  "pilates-tricep-kickback": {
    untracked: "Keep your left shoulder, elbow, and wrist in view.",
    waiting: "Bend your elbows with your upper arms parallel to the floor.",
    ready: "Extend your arms behind you, keeping your upper arms still.",
  },
  "pilates-plie-squat": {
    untracked: legInView,
    waiting: "Stand tall with your feet wide and toes turned out.",
    ready: "Bend your knees out to the sides and lower into a plie squat.",
  },
};

async function loadDetector(signal: AbortSignal) {
  const { loadPilatesDetector } = await import("../../pilates/detector");
  signal.throwIfAborted();
  return loadPilatesDetector(signal);
}

export default function PilatesLesson({
  exercise, sequence, onComplete,
}: LessonControls & { exercise: PilatesExercise }) {
  // A tracking interruption can arrive before React renders the preceding frame.
  const latest = useRef(initialProgress);
  useLayoutEffect(() => { latest.current = initialProgress; }, [exercise]);

  const [progress, setProgress] = useState(initialProgress);
  const messages = cues[exercise.id];
  const { phase, repetitions } = progress;
  const counted = phase === "counted";

  function onFrame(position: PilatesPosition | null) {
    const next = updateRepetitions(latest.current, position);
    latest.current = next;
    if (sequence && next.repetitions >= sequence.target) {
      onComplete(sequence.target);
      setProgress(initialProgress);
    } else {
      setProgress(next);
    }
  }

  return (
    <LessonView
      sequence={sequence}
      onComplete={onComplete}
      movement={exercise}
      count={repetitions}
      positive={counted}
      feedback={counted ? `Repetition counted! ${messages.waiting}` : messages[phase]}
    >
      <CameraView target={exercise.angle} loadDetector={loadDetector} onFrame={onFrame} />
    </LessonView>
  );
}
