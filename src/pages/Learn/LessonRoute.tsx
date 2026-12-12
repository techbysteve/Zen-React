import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { RiCheckboxCircleLine } from "react-icons/ri";
import { Button } from "../../components/ui/button";
import { movements, sequenceMovements, type Movement } from "../../movements/catalog";
import { sequenceTargets } from "../../movements/levels";
import { learn, type GuidedSequence } from "../../navigation";
import PilatesLesson from "./PilatesLesson";
import YogaLesson from "./YogaLesson";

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
  const [completed, setCompleted] = useState<Completion[]>([]);
  const index = completed.length;
  const movement = steps[index];
  if (!movement) return <LessonResults completed={completed} guided={target !== undefined} />;

  function onComplete(count: number) {
    const completion = { movement, count, completedAt: new Date() };
    // Multiple frames or clicks for the same step can only finish it once.
    setCompleted((previous) => previous.length === index ? [...previous, completion] : previous);
  }

  const sequence = target === undefined ? undefined : {
    target,
    position: index + 1,
    total: steps.length,
    next: steps[index + 1]?.name,
  };

  return movement.discipline === "Yoga"
    ? <YogaLesson pose={movement} sequence={sequence} onComplete={onComplete} />
    : <PilatesLesson exercise={movement} sequence={sequence} onComplete={onComplete} />;
}

function LessonResults({ completed, guided }: { completed: Completion[]; guided: boolean }) {
  const { difficulty, discipline } = completed[0].movement;
  const unit = discipline === "Yoga" ? "round" : "repetition";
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
