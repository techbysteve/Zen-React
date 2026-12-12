import { useState } from "react";
import { Link, Navigate, useLocation, useNavigationType, useParams } from "react-router-dom";
import { RiArrowLeftLine, RiCheckboxCircleLine } from "react-icons/ri";
import { LiveMovement } from "../../camera/LiveMovement";
import { Button } from "../../components/ui/button";
import { movements, sequenceMovements, type Movement } from "../../movements/catalog";
import { progressUnits, sequenceTargets } from "../../movements/levels";
import { learn, type GuidedSequence } from "../../navigation";

export default function LessonRoute({ sequence }: { sequence?: GuidedSequence }) {
  const { movementId } = useParams();
  if (sequence) {
    return (
      <LessonSession
        key={sequence.path}
        steps={sequenceMovements(sequence)}
        target={sequenceTargets[sequence.discipline]}
      />
    );
  }
  const movement = movements.find(({ id }) => id === movementId);
  if (!movement) return <Navigate to={learn.path} replace />;
  return <LessonSession key={movement.id} steps={[movement]} />;
}

type Completion = {
  movement: Movement;
  count: number;
  completedAt: Date;
};

function LessonSession({ steps, target }: { steps: Movement[]; target?: number }) {
  const { state } = useLocation();
  const navigation = useNavigationType();
  // A reload or history traversal can retain the catalog link’s state.
  const [started, setStarted] = useState(navigation === "PUSH" && state?.openCamera === true);
  const [{ completed, count }, setLesson] = useState<{ completed: Completion[]; count: number }>({
    completed: [], count: 0,
  });
  const index = completed.length;
  const movement = steps[index];
  if (!movement) return <LessonResults completed={completed} guided={target !== undefined} />;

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

function LessonResults({ completed, guided }: { completed: Completion[]; guided: boolean }) {
  const { difficulty, discipline } = completed[0].movement;
  const unit = progressUnits[discipline];
  return (
    <section className="mx-auto max-w-lg px-5 py-16 text-center">
      <RiCheckboxCircleLine aria-hidden size={56} className="mx-auto text-emerald-700" />
      <h1 className="mt-4 text-3xl font-extrabold" tabIndex={-1} ref={(title) => title?.focus()}>
        {guided ? "Guided sequence complete" : "Lesson complete"}
      </h1>
      <p className="mt-2 font-bold text-rust">Learn · {discipline} · {difficulty}</p>
      <ol className="my-6 divide-y divide-ink/10 rounded-2xl bg-orange-50 px-5 text-left">
        {completed.map(({ movement, count, completedAt }) => (
          <li key={movement.id} className="py-4">
            <div className="flex justify-between gap-3">
              <span className="font-extrabold">{movement.name}</span>
              <span className="shrink-0">{count} {unit}{count === 1 ? "" : "s"}</span>
            </div>
            <time className="text-sm text-ink/75" dateTime={completedAt.toISOString()}>
              {completedAt.toLocaleString()}
            </time>
          </li>
        ))}
      </ol>
      <Button asChild><Link to={learn.path}>Back to Learn</Link></Button>
    </section>
  );
}
