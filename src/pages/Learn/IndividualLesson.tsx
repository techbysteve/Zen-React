import { useState, type ReactNode } from "react";
import { RiArrowLeftLine, RiCheckboxCircleLine } from "react-icons/ri";
import { Link, useLocation, useNavigationType } from "react-router-dom";
import { Button } from "../../components/ui/button";
import type { Movement } from "../../movements/catalog";
import { learn } from "../../navigation";

type LessonProps = {
  movement: Movement;
  children: ReactNode;
  feedback: string;
  positive: boolean;
  count: number;
  timer?: ReactNode;
};

export function IndividualLesson({ movement, children, feedback, positive, count, timer }: LessonProps) {
  const { state } = useLocation();
  const navigation = useNavigationType();
  // A reload or history traversal can retain the catalog link’s state.
  const [started, setStarted] = useState(navigation === "PUSH" && state?.openCamera === true);
  const [result, setResult] = useState<number>();
  const { discipline, difficulty, name, image, instructions } = movement;
  const unit = discipline === "Yoga" ? "round" : "repetition";

  if (result !== undefined) {
    return (
      <section className="mx-auto max-w-lg px-5 py-16 text-center">
        <RiCheckboxCircleLine aria-hidden size={56} className="mx-auto text-emerald-700" />
        <h1 className="mt-4 text-3xl font-extrabold" tabIndex={-1} ref={(title) => title?.focus()}>
          Lesson complete
        </h1>
        <p className="my-6 text-lg">{name} · {result} {unit}{result === 1 ? "" : "s"}</p>
        <Button asChild><Link to={learn.path}>Back to Learn</Link></Button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
      <header className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-rust">{discipline} · {difficulty}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{name}</h1>
        </div>
        <Button asChild variant="outline" className="px-3">
          <Link to={learn.path}><RiArrowLeftLine aria-hidden /> Back to Learn</Link>
        </Button>
      </header>
      <div className="grid items-start gap-7 lg:grid-cols-[3fr_2fr] lg:gap-10">
        <div>
          {started ? children : (
            <div className="grid aspect-4/3 max-h-[52dvh] place-items-center rounded-3xl bg-ink">
              <Button variant="accent" onClick={() => setStarted(true)}>Open camera</Button>
            </div>
          )}
          <div className="mt-3 rounded-2xl bg-orange-50 p-4 sm:p-5">
            <p role="status" className={`font-bold ${positive ? "text-emerald-800" : "text-ink"}`}>
              {feedback}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4">
              {timer}
              <div>
                <p className="text-sm font-bold capitalize">{unit}s</p>
                <p className="text-2xl font-extrabold tabular-nums">{count}</p>
              </div>
              <Button className="w-full sm:ml-auto sm:w-auto" disabled={count < 1} onClick={() => setResult(count)}>
                Mark as complete
              </Button>
            </div>
          </div>
          <p className="mt-3 text-center text-sm text-ink/75">
            Live feedback runs on your device. Your video is never saved or uploaded.
          </p>
        </div>
        <div>
          <div className="h-40 rounded-2xl bg-orange-50 p-3 lg:h-48">
            <img src={image} alt={`${name} reference`} className="size-full object-contain mix-blend-multiply" />
          </div>
          <h2 className="mt-5 mb-3 text-xl font-extrabold">Instructions</h2>
          <p className="leading-relaxed whitespace-pre-line text-ink/85">{instructions}</p>
        </div>
      </div>
    </section>
  );
}
