import { Component } from "react";
import { usePaginatedQuery, useQuery } from "convex/react";
import { Link, Navigate } from "react-router-dom";
import { RiArrowRightLine, RiBookOpenLine, RiArrowDownSLine, RiTimerLine } from "react-icons/ri";
import { api } from "../../../convex/_generated/api";
import { Button } from "../../components/ui/button";
import { MovementResults, resultsForDiscipline } from "../../movements/ActivitySummary";
import { disciplines } from "../../movements/levels";
import { SessionDetails } from "../Practice/SessionDetails";
import { learn, practice } from "../../navigation";

const activities = [
  { ...learn, icon: RiBookOpenLine, description: "Follow a lesson to learn a Yoga pose or Pilates exercise." },
  { ...practice, icon: RiTimerLine, description: "Choose a movement and count your rounds or repetitions." },
];

export default function Dashboard() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Your Dashboard</h1>
      <PracticeHistoryBoundary />
    </section>
  );
}

class PracticeHistoryBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return <PracticeHistory />;
    return (
      <div className="mt-6">
        <p role="alert">We couldn’t load your Practice history.</p>
        <Button className="mt-4" onClick={() => this.setState({ failed: false })}>Try again</Button>
      </div>
    );
  }
}

const pageSize = 10;

function PracticeHistory() {
  const totals = useQuery(api.practice.totals);
  const { results, status, loadMore } = usePaginatedQuery(api.practice.history, {}, { initialNumItems: pageSize });

  if (totals === null) return <Navigate to="/login" replace />;
  if (status === "LoadingFirstPage" || totals === undefined) {
    return <p role="status" className="mt-6">Loading Practice history…</p>;
  }
  if (!results.length) return <EmptyDashboard />;

  return (
    <div className="mt-10 grid items-start gap-10 md:grid-cols-2">
      <section>
        <h2 className="text-2xl font-extrabold">Practice history</h2>
        <p className="mt-2 text-ink/75">Select a session to see your results.</p>
        <ol className="mt-5 divide-y divide-ink/15 border-y border-ink/15">
          {results.map((summary) => (
            <li key={summary.sessionId}>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4">
                  <span>
                    <span className="text-lg font-extrabold text-rust">{summary.discipline}</span>
                    <SessionDetails summary={summary} />
                  </span>
                  <RiArrowDownSLine aria-hidden size={24} className="shrink-0 group-open:rotate-180" />
                </summary>
                <MovementResults results={resultsForDiscipline(summary.totals, summary.discipline)} />
              </details>
            </li>
          ))}
        </ol>
        {status !== "Exhausted" && (
          <Button className="mt-5" variant="outline" disabled={status === "LoadingMore"} onClick={() => loadMore(pageSize)}>
            {status === "LoadingMore" ? "Loading…" : "Load older sessions"}
          </Button>
        )}
      </section>
      <section>
        <h2 className="text-2xl font-extrabold">Practice totals</h2>
        <p className="mt-2 text-ink/75">Across all saved sessions</p>
        {disciplines.map((discipline) => {
          const counts = resultsForDiscipline(totals, discipline);
          return counts.length > 0 && (
            <section key={discipline} className="mt-6">
              <h3 className="text-lg font-extrabold text-rust">{discipline}</h3>
              <MovementResults results={counts} />
            </section>
          );
        })}
      </section>
    </div>
  );
}

function EmptyDashboard() {
  return (
    <>
      <p className="mt-4 text-lg text-ink/80">No saved sessions yet. Finish a Practice session to see it here.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {activities.map(({ path, label, description, icon: Icon }) => (
          <section key={path} className="flex flex-col items-start rounded-2xl bg-orange-50 p-7">
            <Icon aria-hidden size={32} className="text-rust" />
            <h2 className="mt-5 text-2xl font-extrabold">{label}</h2>
            <p className="mt-2 mb-6 grow leading-relaxed">{description}</p>
            <Button asChild>
              <Link to={path}>Start {label} <RiArrowRightLine aria-hidden /></Link>
            </Button>
          </section>
        ))}
      </div>
    </>
  );
}
