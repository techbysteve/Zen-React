import { LuChevronDown, LuDumbbell, LuFlower2 } from "react-icons/lu";
import { Button } from "../../components/ui/button";
import { MovementResults, resultsForDiscipline } from "../../movements/ActivitySummary";
import { progressUnits } from "../../movements/levels";
import type { SessionSummary } from "../Practice/session";
import { formatDuration } from "./activity";

const when = new Intl.DateTimeFormat(undefined, {
  day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
});

function SessionRow({ summary }: { summary: SessionSummary }) {
  const { discipline, startedAt, durationMs, totals } = summary;
  const results = resultsForDiscipline(totals, discipline);
  const count = results.reduce((sum, result) => sum + result.count, 0);
  const yoga = discipline === "Yoga";
  const Icon = yoga ? LuFlower2 : LuDumbbell;

  return (
    <li>
      <details className="group">
        <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto_auto] items-center gap-x-3 py-4 sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 [&::-webkit-details-marker]:hidden">
          <span className={`grid size-10 place-items-center rounded-full max-sm:hidden ${yoga ? "bg-orange-100 text-rust" : "bg-violet-100 text-violet-800"}`}>
            <Icon aria-hidden size={21} />
          </span>
          <span>
            <span className="block font-extrabold group-hover:text-rust">{discipline}</span>
            <time dateTime={new Date(startedAt).toISOString()} className="mt-0.5 block text-xs text-balance text-ink/70 sm:text-sm">
              {when.format(startedAt)}
            </time>
          </span>
          <span className="grid gap-y-1 text-right text-sm tabular-nums sm:grid-cols-[auto_7rem] sm:gap-x-4">
            <span className="font-bold">{formatDuration(durationMs)}</span>
            <span className="font-semibold max-sm:text-xs max-sm:text-ink/75">
              {count} {progressUnits[discipline]}{count === 1 ? "" : "s"}
            </span>
          </span>
          <LuChevronDown size={18} aria-hidden className="text-ink/60 group-open:rotate-180" />
        </summary>
        <div className="text-sm [&>ol]:mt-0 [&>ol]:mb-4">
          <MovementResults results={results} />
        </div>
      </details>
    </li>
  );
}

type HistoryProps = {
  sessions: SessionSummary[];
  loading: boolean;
  onMore?: () => void;
};

export function SessionHistory({ sessions, loading, onMore }: HistoryProps) {
  return (
    <section className="min-w-0 self-start rounded-3xl border border-ink/15 p-5 sm:p-7">
      <h2 className="text-xl font-extrabold tracking-tight">Practice history</h2>
      <p className="mt-1 text-sm font-medium text-ink/65">Select a session to see your results.</p>
      <ol className="mt-3 divide-y divide-ink/10">
        {sessions.map(summary => <SessionRow key={summary.sessionId} summary={summary} />)}
      </ol>
      {onMore && (
        <Button className="mt-3 w-full" variant="outline" disabled={loading} onClick={onMore}>
          {loading ? "Loading…" : "Load older sessions"}
        </Button>
      )}
    </section>
  );
}
