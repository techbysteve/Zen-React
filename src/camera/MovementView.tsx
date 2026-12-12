import type { ReactNode } from "react";
import type { Movement } from "../movements/catalog";
import { movementReference } from "../movements/reference";
import { progressUnits } from "../movements/levels";

export type MovementControls = {
  onEarn: (amount: number) => void;
  count: ReactNode;
  headerAction: ReactNode;
  progressAction: ReactNode;
  startAction?: ReactNode;
  step?: string;
};

type MovementProps = Omit<MovementControls, "onEarn"> & {
  movement: Movement;
  children: ReactNode;
  feedback: string;
  positive: boolean;
  timer?: ReactNode;
};

function focusTitle(title: HTMLHeadingElement | null) {
  title?.focus();
}

export function MovementView({
  movement, children, feedback, positive, count, timer, step, headerAction, progressAction, startAction,
}: MovementProps) {
  const { discipline, difficulty, name } = movement;
  const { image, instructions } = movementReference(movement);
  const unit = progressUnits[discipline];

  return (
    <section className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div aria-live="polite" aria-atomic="true">
          <p className="text-sm font-bold text-rust">
            {discipline} · {difficulty}
            {step && ` · ${step}`}
          </p>
          <h1 ref={focusTitle} tabIndex={-1} className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {name}
          </h1>
        </div>
        {headerAction}
      </header>
      <div className="grid items-start gap-7 lg:grid-cols-[3fr_2fr] lg:gap-10">
        <div>
          {startAction ? (
            <div className="grid aspect-4/3 max-h-[52dvh] place-items-center rounded-3xl bg-ink">
              {startAction}
            </div>
          ) : children}
          <div className="mt-3 rounded-2xl bg-orange-50 p-4 sm:p-5">
            <p role="status" className={`font-bold ${positive ? "text-emerald-800" : "text-ink"}`}>
              {feedback}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4">
              {timer}
              <div>
                <p className="text-sm font-bold capitalize">{unit}s</p>
                <p className="text-2xl font-extrabold tabular-nums">
                  {count}
                </p>
              </div>
              {progressAction}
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
