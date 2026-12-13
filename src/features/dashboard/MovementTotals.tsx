import { useState, type CSSProperties } from "react";
import { disciplineColors } from "./activity";
import { DisciplineSwitch } from "../movements/DisciplineSwitch";
import { resultsForDiscipline } from "../progress/ActivitySummary";
import { progressUnits, type Discipline } from "../movements/levels";

export function MovementTotals({ totals }: { totals: Record<string, number> }) {
  const [discipline, setDiscipline] = useState<Discipline>(() =>
    resultsForDiscipline(totals, "Yoga").length ? "Yoga" : "Pilates",
  );
  const [expanded, setExpanded] = useState(false);
  const results = resultsForDiscipline(totals, discipline).sort((a, b) => b.count - a.count);
  const max = results[0]?.count || 1;
  const unit = progressUnits[discipline];

  return (
    <section className="movement-totals min-w-0 self-start rounded-3xl border border-ink/15 p-5 sm:p-7">
      <h2 className="text-xl font-extrabold tracking-tight">Movement totals</h2>
      <p className="mt-1 text-sm font-medium text-ink/65">Across all saved sessions</p>
      <DisciplineSwitch
        label="Movement totals by discipline"
        value={discipline}
        onChange={(option) => {
          setDiscipline(option);
          setExpanded(false);
        }}
        className="mt-5 bg-ink/5"
        light
      />
      {!results.length && <p className="mt-6 text-sm">No saved {discipline} sessions yet.</p>}
      <ol className="mt-6 space-y-6">
        {(expanded ? results : results.slice(0, 5)).map(({ movement, count }) => (
          <li key={movement.id}>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
              <span className="font-bold">{movement.name}</span>
              <span className="font-semibold text-ink/75 tabular-nums">
                {count} {unit}
                {count === 1 ? "" : "s"}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-ink/5">
              <div
                className="movement-bar h-full rounded-full"
                style={
                  {
                    "--bar-offset": `${(count / max - 1) * 100}%`,
                    backgroundColor: disciplineColors[discipline],
                  } as CSSProperties
                }
              />
            </div>
          </li>
        ))}
      </ol>
      {results.length > 5 && (
        <button
          type="button"
          className="mt-4 min-h-11 cursor-pointer text-sm font-extrabold text-rust hover:underline"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show fewer" : `Show all ${results.length} ${discipline === "Yoga" ? "poses" : "exercises"}`}
        </button>
      )}
    </section>
  );
}
