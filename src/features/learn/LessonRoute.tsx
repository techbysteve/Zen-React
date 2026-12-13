import { useEffect, useState } from "react";
import { useConvexConnectionState, useMutation } from "convex/react";
import { Link, Navigate, useLocation, useNavigate, useNavigationType, useParams } from "react-router-dom";
import { RiArrowLeftLine } from "react-icons/ri";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { LiveMovement } from "../camera/LiveMovement";
import { Button } from "../../shared/ui/button";
import { Loader } from "../../shared/ui/loader";
import { ActivitySummary } from "../progress/ActivitySummary";
import { movements, sequenceMovements, type Movement } from "../movements/catalog";
import { discardGuestResult, keepGuestResult } from "../progress/guestResult";
import type { LessonCompletion } from "../progress/results";
import { sequenceTargets } from "../movements/levels";
import { saveProgress, type SaveStatus } from "../progress/saveProgress";
import { guestResultPath, learn, learnHistoryPath, type GuidedSequence } from "../../app/navigation";

type LessonProps = { accountId?: Id<"users">; sequence?: GuidedSequence };

export default function LessonRoute({ accountId, sequence }: LessonProps) {
  const { movementId } = useParams();
  if (sequence) {
    return (
      <LessonSession
        key={sequence.path}
        accountId={accountId}
        steps={sequenceMovements(sequence)}
        target={sequenceTargets[sequence.discipline]}
      />
    );
  }
  const movement = movements.find(({ id }) => id === movementId);
  if (!movement) return <Navigate to={learn.path} replace />;
  return <LessonSession key={movement.id} accountId={accountId} steps={[movement]} />;
}

type Completion = {
  movement: Movement;
  count: number;
  completedAt: Date;
};

type LessonSessionProps = { accountId?: Id<"users">; steps: Movement[]; target?: number };

function LessonSession({ accountId, steps, target }: LessonSessionProps) {
  // A guest's in-progress lesson must never be saved automatically after sign-in.
  const [owner] = useState(accountId);
  const { state } = useLocation();
  const navigation = useNavigationType();
  // A reload or history traversal can retain the catalog link’s state.
  const [started, setStarted] = useState(navigation === "PUSH" && state?.openCamera === true);
  useEffect(() => {
    if (started) discardGuestResult();
  }, [started]);
  const [{ completed, count }, setLesson] = useState<{ completed: Completion[]; count: number }>({
    completed: [],
    count: 0,
  });
  const index = completed.length;
  const movement = steps[index];
  if (!movement) return <LessonResults owner={owner} completed={completed} guided={target !== undefined} />;

  function advance(action: number | "complete") {
    const completedAt = new Date();
    setLesson((previous) => {
      if (previous.completed.length !== index) return previous;
      const total = action === "complete" ? previous.count : previous.count + action;
      if (action !== "complete" && (target === undefined || total < target)) {
        return { ...previous, count: total };
      }
      const completion = { movement, count: target ?? total, completedAt };
      return { completed: [...previous.completed, completion], count: 0 };
    });
  }

  const next = steps[index + 1];
  const label = movement.discipline === "Yoga" ? "Pose" : "Exercise";
  return (
    <LiveMovement
      movement={movement}
      step={target ? `${label} ${index + 1} of ${steps.length}` : undefined}
      count={target ? `${count} / ${target}` : count}
      onEarn={advance}
      startAction={
        !started && (
          <Button variant="accent" onClick={() => setStarted(true)}>
            Open camera
          </Button>
        )
      }
      headerAction={
        <Button asChild variant="outline" className="shrink-0 px-3">
          <Link to={learn.path}>
            <RiArrowLeftLine aria-hidden /> Back to Learn
          </Link>
        </Button>
      }
      progressAction={
        target ? (
          <p className="text-sm font-bold sm:ml-auto">{next ? `Up next: ${next.name}` : "Final movement"}</p>
        ) : (
          <Button className="w-full sm:ml-auto sm:w-auto" disabled={count < 1} onClick={() => advance("complete")}>
            Mark as complete
          </Button>
        )
      }
    />
  );
}

type ResultsProps = { owner?: Id<"users">; completed: Completion[]; guided: boolean };

function LessonResults({ owner, completed, guided }: ResultsProps) {
  const navigate = useNavigate();
  const [result] = useState(() => ({
    completion: {
      completionId: crypto.randomUUID(),
      completedAt: completed[completed.length - 1].completedAt.getTime(),
      kind: guided ? "guided" : "individual",
      results: completed.map(({ movement, count }) => ({ movementId: movement.id, count })),
    } satisfies LessonCompletion,
    stepTimes: completed.map((step) => step.completedAt.getTime()),
  }));

  useEffect(() => {
    if (owner) return;
    keepGuestResult(result);
    navigate(guestResultPath, { replace: true });
  }, [owner, result, navigate]);

  if (!owner) return null;
  return (
    <ActivitySummary result={result}>
      <SaveCompletion owner={owner} completion={result.completion} />
    </ActivitySummary>
  );
}

function SaveCompletion({ owner, completion }: { owner: Id<"users">; completion: LessonCompletion }) {
  const save = useMutation(api.learn.save);
  const { isWebSocketConnected } = useConvexConnectionState();
  const [status, setStatus] = useState<SaveStatus>("saving");

  useEffect(() => {
    if (status !== "saving") return;
    void saveProgress(() => save({ expectedUserId: owner, completion })).then(setStatus);
  }, [save, owner, completion, status]);

  if (status === "saving") {
    return (
      <Loader>
        {isWebSocketConnected
          ? "Saving to Learn history…"
          : "Keep this page open while Zen reconnects to save your progress."}
      </Loader>
    );
  }
  return (
    <>
      {status === "saved" ? (
        <p role="status">Saved to your Learn history.</p>
      ) : (
        <p role="alert" className="text-rust">
          {status === "failed"
            ? "We couldn’t confirm the save. Check your connection and try again."
            : status.rejection}
        </p>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {status === "failed" && <Button onClick={() => setStatus("saving")}>Retry save</Button>}
        {status === "saved" && (
          <Button asChild>
            <Link to={learnHistoryPath}>View Learn history</Link>
          </Button>
        )}
        <Button asChild variant="outline">
          <Link to={learn.path}>Back to Learn</Link>
        </Button>
      </div>
    </>
  );
}
