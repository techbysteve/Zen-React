import { usePaginatedQuery } from "convex/react";
import { Link } from "react-router-dom";
import { RiArrowRightLine, RiBookOpenLine } from "react-icons/ri";
import { api } from "../../../convex/_generated/api";
import { Button } from "../../shared/ui/button";
import { Loader } from "../../shared/ui/loader";
import { movements } from "../movements/catalog";
import { learn } from "../../app/navigation";
import { historyDate } from "./activity";

const pageSize = 10;

export function LearnHistory() {
  const { results, status, loadMore } = usePaginatedQuery(api.learn.history, {}, { initialNumItems: pageSize });
  if (status === "LoadingFirstPage") return <Loader className="flex-1">Loading Learn history…</Loader>;

  return (
    <section className="rounded-3xl border border-ink/15 p-5 sm:p-7">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="flex items-center gap-3 text-xl font-extrabold tracking-tight">
          <RiBookOpenLine aria-hidden className="text-rust" /> Learn history
        </h2>
        <Button asChild>
          <Link to={learn.path}>
            Start a lesson <RiArrowRightLine aria-hidden />
          </Link>
        </Button>
      </header>
      {!results.length ? (
        <p className="mt-5 text-ink/80">
          No saved lessons yet. Mark an individual lesson as complete or finish a guided sequence to see it here.
        </p>
      ) : (
        <ol className="mt-3 divide-y divide-ink/10">
          {results.map(({ completionId, completedAt, kind, results: steps }) => {
            const first = movements.find(({ id }) => id === steps[0].movementId);
            const level = first && `${first.difficulty} ${first.discipline}`;
            const guided = kind === "guided";
            return (
              <li
                key={completionId}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <div>
                  <h3 className="font-extrabold">
                    {guided ? `${level ?? "Learn"} guided sequence` : (first?.name ?? steps[0].movementId)}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink/75">
                    {guided
                      ? steps
                          .map(({ movementId }) => movements.find(({ id }) => id === movementId)?.name ?? movementId)
                          .join(" · ")
                      : `Individual lesson · ${level ?? "Learn"}`}
                  </p>
                </div>
                <time dateTime={new Date(completedAt).toISOString()} className="shrink-0 text-sm text-ink/70">
                  {historyDate.format(completedAt)}
                </time>
              </li>
            );
          })}
        </ol>
      )}
      {status !== "Exhausted" && (
        <Button
          className="mt-3 w-full"
          variant="outline"
          loadingLabel={status === "LoadingMore" && "Loading…"}
          onClick={() => loadMore(pageSize)}
        >
          Load older completions
        </Button>
      )}
    </section>
  );
}
