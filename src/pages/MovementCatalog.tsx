import { useState } from "react";
import { generatePath, Link } from "react-router-dom";
import { RiCameraLine, RiCloseLine } from "react-icons/ri";
import { Button } from "../components/ui/button";
import { sequenceMovements, type Movement } from "../movements/catalog";
import { movementReference } from "../movements/reference";
import { disciplines, sequenceTargets, type Discipline } from "../movements/levels";
import { MovementSelector } from "../movements/MovementSelector";
import { guidedSequences, individualLessonPath } from "../navigation";
import { roundMs } from "../yoga/rounds";

type PracticeStart = {
  online: boolean;
  onStart: (movement: Movement) => void;
};

type CatalogProps = {
  practice?: PracticeStart;
  initialMovement?: Movement;
};

export default function MovementCatalog({ practice, initialMovement }: CatalogProps) {
  const [discipline, setDiscipline] = useState<Discipline>(initialMovement?.discipline ?? "Yoga");
  const [selected, setSelected] = useState(initialMovement);

  return (
    <section className="mx-auto max-w-7xl px-5 py-8 sm:px-6 sm:py-12 lg:px-10">
      <header className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{practice ? "Practice" : "Learn"}</h1>
          <p className="mt-3 text-ink/75">
            {practice
              ? "Choose your first movement. You’ll need an internet connection to start."
              : "Follow a guided sequence or learn one movement at your own pace."}
          </p>
        </div>
        <div role="group" aria-label="Discipline" className="flex rounded-full bg-orange-50 p-1 max-sm:w-full">
          {disciplines.map((option) => (
            <Button
              key={option}
              type="button"
              variant={option === discipline ? "default" : "outline"}
              aria-pressed={option === discipline}
              className="flex-1 border-0 px-8 text-base"
              onClick={() => setDiscipline(option)}
            >
              {option}
            </Button>
          ))}
        </div>
      </header>

      {!practice && (
        <>
          <SequencePicker discipline={discipline} />
          <h2 className="mt-10 text-2xl font-extrabold">Individual lessons</h2>
        </>
      )}
      <MovementSelector discipline={discipline} onSelect={setSelected} />
      {selected && <MovementDetails movement={selected} practice={practice} onClose={() => setSelected(undefined)} />}
    </section>
  );
}

function SequencePicker({ discipline }: { discipline: Discipline }) {
  const sequences = guidedSequences.filter((sequence) => sequence.discipline === discipline);
  return (
    <section className="mt-8 border-t border-ink/15 pt-6" aria-labelledby="guided-title">
      <h2 id="guided-title" className="text-2xl font-extrabold">Guided sequences</h2>
      <p className="mt-2 text-ink/75">
        {discipline === "Yoga"
          ? `Move on automatically after ${sequenceTargets[discipline]} rounds of ${roundMs / 1000} seconds per pose.`
          : `Move on automatically after ${sequenceTargets[discipline]} repetitions per exercise.`}
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {sequences.map((sequence) => (
          <article key={sequence.path} className="flex flex-col rounded-2xl bg-orange-50 p-5">
            <h3 className="text-lg font-extrabold">{sequence.difficulty} {discipline}</h3>
            <ol className="my-4 flex-1 list-inside list-decimal space-y-1 text-sm leading-6 marker:font-bold marker:text-rust">
              {sequenceMovements(sequence).map(({ id, name }) => <li key={id}>{name}</li>)}
            </ol>
            <Button asChild className="self-start">
              <Link to={sequence.path} state={{ openCamera: true }}>
                <RiCameraLine aria-hidden size={18} /> Open camera
                <span className="sr-only"> for {sequence.difficulty} {discipline} sequence</span>
              </Link>
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}

type MovementDetailsProps = {
  movement: Movement;
  practice?: PracticeStart;
  onClose: () => void;
};

function MovementDetails({ movement, practice, onClose }: MovementDetailsProps) {
  const { id, discipline, difficulty, name } = movement;
  const { image, instructions } = movementReference(movement);

  return (
    <dialog
      ref={(dialog) => dialog?.showModal()}
      aria-labelledby="movement-title"
      className="m-auto max-h-[92dvh] w-[min(94vw,56rem)] overscroll-contain rounded-3xl bg-white text-ink backdrop:bg-ink/75"
      onClose={onClose}
    >
      <form method="dialog" className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-white p-5 sm:px-8">
        <div>
          <p className="text-sm font-bold text-rust">{discipline} · {difficulty}</p>
          <h2 id="movement-title" className="mt-1 text-2xl font-extrabold sm:text-3xl">{name}</h2>
        </div>
        <Button variant="outline" aria-label="Close" className="size-11 shrink-0 p-0">
          <RiCloseLine aria-hidden size={22} />
        </Button>
      </form>
      <div className="grid gap-6 px-5 pb-6 sm:px-8 md:grid-cols-[2fr_3fr] md:gap-8">
        <div className="grid h-52 place-items-center rounded-2xl bg-orange-50 p-5 md:sticky md:top-28 md:h-72">
          <img src={image} alt={`${name} reference`} className="size-full min-h-0 object-contain mix-blend-multiply" />
        </div>
        <div>
          <h3 className="mb-3 text-lg font-extrabold">Instructions</h3>
          <p className="leading-relaxed whitespace-pre-line text-ink/85">{instructions}</p>
        </div>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 p-5 sm:px-8">
        {practice ? (
          <>
            <p role="status" className="max-w-md text-sm text-ink/75">
              {practice.online
                ? `Start your camera for ${discipline}. You can change movements and levels. Finish the session to switch disciplines.`
                : "You’re offline. Connect to the internet to start Practice."}
            </p>
            <Button disabled={!practice.online} onClick={() => practice.onStart(movement)}>
              <RiCameraLine aria-hidden size={18} /> Start session
            </Button>
          </>
        ) : (
          <>
            <p className="text-sm text-ink/75">
              {discipline === "Yoga"
                ? `Hold ${name} for ${roundMs / 1000} seconds to earn a round, then finish when you’re ready.`
                : "Complete one repetition, then finish when you’re ready."}
            </p>
            <Button asChild>
              <Link to={generatePath(individualLessonPath, { movementId: id })} state={{ openCamera: true }}>
                <RiCameraLine aria-hidden size={18} /> Open camera
              </Link>
            </Button>
          </>
        )}
      </footer>
    </dialog>
  );
}
