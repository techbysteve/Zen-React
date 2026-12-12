import { useEffect, useState } from "react";
import { useConvexConnectionState, useMutation } from "convex/react";
import type { FunctionArgs } from "convex/server";
import { ConvexError } from "convex/values";
import { Link, Navigate, useLocation, useNavigationType, useParams } from "react-router-dom";
import { RiArrowLeftLine } from "react-icons/ri";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { LiveMovement } from "../../camera/LiveMovement";
import { Button } from "../../components/ui/button";
import { ActivitySummary } from "../../movements/ActivitySummary";
import { movements, sequenceMovements, type Movement } from "../../movements/catalog";
import { sequenceTargets } from "../../movements/levels";
import { learn, learnHistoryPath, type GuidedSequence } from "../../navigation";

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
  const [{ completed, count }, setLesson] = useState<{ completed: Completion[]; count: number }>({
    completed: [], count: 0,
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
      startAction={!started && <Button variant="accent" onClick={() => setStarted(true)}>Open camera</Button>}
      headerAction={
        <Button asChild variant="outline" className="shrink-0 px-3">
          <Link to={learn.path}><RiArrowLeftLine aria-hidden /> Back to Learn</Link>
        </Button>
      }
      progressAction={target ? (
        <p className="text-sm font-bold sm:ml-auto">
          {next ? `Up next: ${next.name}` : "Final movement"}
        </p>
      ) : (
        <Button className="w-full sm:ml-auto sm:w-auto" disabled={count < 1} onClick={() => advance("complete")}>
          Mark as complete
        </Button>
      )}
    />
  );
}

type ResultsProps = { owner?: Id<"users">; completed: Completion[]; guided: boolean };

function LessonResults({ owner, completed, guided }: ResultsProps) {
  const { difficulty, discipline } = completed[0].movement;
  return (
    <ActivitySummary
      title={guided ? "Guided sequence complete" : "Lesson complete"}
      subtitle={`Learn · ${discipline} · ${difficulty}`}
      results={completed}
    >
      {owner
        ? <SaveCompletion owner={owner} completed={completed} guided={guided} />
        : <Button asChild><Link to={learn.path}>Back to Learn</Link></Button>}
    </ActivitySummary>
  );
}

function SaveCompletion({ owner, completed, guided }: Required<ResultsProps>) {
  const save = useMutation(api.learn.save);
  const { isWebSocketConnected } = useConvexConnectionState();
  const [submission] = useState<FunctionArgs<typeof api.learn.save>>(() => ({
    expectedUserId: owner,
    completion: {
      completionId: crypto.randomUUID(),
      completedAt: completed[completed.length - 1].completedAt.getTime(),
      kind: guided ? "guided" : "individual",
      results: completed.map(({ movement, count }) => ({ movementId: movement.id, count })),
    },
  }));
  const [status, setStatus] = useState<"saving" | "saved" | "failed" | { rejection: string }>("saving");

  useEffect(() => {
    if (status !== "saving") return;
    if (!navigator.onLine) {
      setStatus("failed");
      return;
    }
    void save(submission).then(
      () => setStatus("saved"),
      (error) => setStatus(error instanceof ConvexError && typeof error.data === "string"
        ? { rejection: error.data }
        : "failed"),
    );
  }, [save, submission, status]);

  if (status === "saving") {
    return (
      <p role="status">
        {isWebSocketConnected ? "Saving to Learn history…" : "Keep this page open while Zen reconnects to save your progress."}
      </p>
    );
  }
  return (
    <>
      {status === "saved" ? <p role="status">Saved to your Learn history.</p> : (
        <p role="alert" className="text-rust">
          {status === "failed"
            ? "We couldn’t confirm the save. Check your connection and try again."
            : status.rejection}
        </p>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {status === "failed" && <Button onClick={() => setStatus("saving")}>Retry save</Button>}
        {status === "saved" && <Button asChild><Link to={learnHistoryPath}>View Learn history</Link></Button>}
        <Button asChild variant="outline"><Link to={learn.path}>Back to Learn</Link></Button>
      </div>
    </>
  );
}
