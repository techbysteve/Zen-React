import type { ReactNode } from "react";
import { RiCheckboxCircleLine } from "react-icons/ri";
import { movements, type Movement, type MovementId } from "../movements/catalog";
import { SessionDetails } from "./SessionDetails";
import type { ActivityResult } from "./results";
import { progressUnits, type Discipline } from "../movements/levels";

type MovementResult = { movement: Movement; count: number; completedAt?: Date };

function describeResult(result: ActivityResult) {
  if ("summary" in result) {
    const { summary } = result;
    return {
      title: "Session summary",
      subtitle: `Practice · ${summary.discipline}`,
      results: resultsForDiscipline(summary.totals, summary.discipline),
      details: <SessionDetails summary={summary} />,
    };
  }

  const { completion, stepTimes } = result;
  const results = completion.results.map(({ movementId, count }, index) => {
    const movement = movements.find((m) => m.id === movementId);
    if (!movement) throw new Error(`Unknown lesson movement: ${movementId}`);
    return { movement, count, completedAt: new Date(stepTimes[index]) };
  });
  const { discipline, difficulty } = results[0].movement;
  return {
    title: completion.kind === "guided" ? "Guided sequence complete" : "Lesson complete",
    subtitle: `Learn · ${discipline} · ${difficulty}`,
    results,
  };
}

function focusTitle(title: HTMLHeadingElement | null) {
  title?.focus();
}

export function ActivitySummary({ result, children }: { result: ActivityResult; children: ReactNode }) {
  const { title, subtitle, details, results } = describeResult(result);
  return (
    <section className="mx-auto max-w-lg px-5 py-12 text-center sm:py-16">
      <RiCheckboxCircleLine aria-hidden size={56} className="completion-mark mx-auto text-emerald-700" />
      <h1 className="mt-4 text-3xl font-extrabold" tabIndex={-1} ref={focusTitle}>
        {title}
      </h1>
      <p className="mt-2 font-bold text-rust">{subtitle}</p>
      {details}
      <MovementResults results={results} />
      {children}
    </section>
  );
}

export function resultsForDiscipline(totals: Partial<Record<MovementId, number>>, discipline: Discipline) {
  return movements.flatMap((movement) => {
    const count = totals[movement.id];
    return movement.discipline === discipline && count !== undefined ? [{ movement, count }] : [];
  });
}

export function MovementResults({ results }: { results: MovementResult[] }) {
  return (
    <ol className="my-6 divide-y divide-ink/10 rounded-2xl bg-orange-50 px-5 text-left">
      {results.map(({ movement, count, completedAt }) => (
        <li key={movement.id} className="py-4">
          <div className="flex justify-between gap-3">
            <span className="font-extrabold">{movement.name}</span>
            <span className="shrink-0">
              {count} {progressUnits[movement.discipline]}
              {count === 1 ? "" : "s"}
            </span>
          </div>
          {completedAt && (
            <time className="text-sm text-ink/75" dateTime={completedAt.toISOString()}>
              {completedAt.toLocaleString()}
            </time>
          )}
        </li>
      ))}
    </ol>
  );
}
