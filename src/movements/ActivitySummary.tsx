import type { ReactNode } from "react";
import { RiCheckboxCircleLine } from "react-icons/ri";
import { movements, type Movement, type MovementId } from "./catalog";
import { progressUnits, type Discipline } from "./levels";

type SummaryProps = {
  title: string;
  subtitle: string;
  details?: ReactNode;
  results: { movement: Movement; count: number; completedAt?: Date }[];
  children: ReactNode;
};

function focusTitle(title: HTMLHeadingElement | null) {
  title?.focus();
}

export function ActivitySummary({ title, subtitle, details, results, children }: SummaryProps) {
  return (
    <section className="mx-auto max-w-lg px-5 py-12 text-center sm:py-16">
      <RiCheckboxCircleLine aria-hidden size={56} className="mx-auto text-emerald-700" />
      <h1 className="mt-4 text-3xl font-extrabold" tabIndex={-1} ref={focusTitle}>{title}</h1>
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

export function MovementResults({ results }: Pick<SummaryProps, "results">) {
  return (
    <ol className="my-6 divide-y divide-ink/10 rounded-2xl bg-orange-50 px-5 text-left">
      {results.map(({ movement, count, completedAt }) => (
        <li key={movement.id} className="py-4">
          <div className="flex justify-between gap-3">
            <span className="font-extrabold">{movement.name}</span>
            <span className="shrink-0">{count} {progressUnits[movement.discipline]}{count === 1 ? "" : "s"}</span>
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
