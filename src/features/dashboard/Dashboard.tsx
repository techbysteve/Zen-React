import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { usePaginatedQuery, useQuery } from "convex/react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { LuArrowUpRight, LuCalendarDays, LuChevronDown } from "react-icons/lu";
import { RiArrowRightLine, RiBookOpenLine, RiTimerLine } from "react-icons/ri";
import { api } from "../../../convex/_generated/api";
import { Button } from "../../shared/ui/button";
import { Loader } from "../../shared/ui/loader";
import { dashboard, learn, learnHistoryPath, practice } from "../../app/navigation";
import { activityForPeriod, localDay } from "./activity";
import { LearnHistory } from "./LearnHistory";
import { MovementTotals } from "./MovementTotals";
import { PracticeCharts } from "./PracticeCharts";
import { SessionHistory } from "./SessionHistory";

const activities = [
  { ...learn, icon: RiBookOpenLine, description: "Follow a lesson to learn a Yoga pose or Pilates exercise." },
  { ...practice, icon: RiTimerLine, description: "Choose a movement and count your rounds or repetitions." },
];

export default function Dashboard() {
  const [params] = useSearchParams();
  const learning = params.get("view") === "learn";
  const activity = learning ? learn.label : practice.label;
  return (
    <section className="dashboard-page page-width flex flex-col py-8 sm:py-12">
      <header className="mb-7 flex flex-wrap items-center justify-between gap-5 sm:mb-9">
        <h1 className="text-3xl font-extrabold tracking-tight min-[360px]:text-4xl sm:text-5xl">Your Dashboard</h1>
        <nav aria-label="Saved progress" className="flex rounded-full bg-orange-50 p-1 max-sm:w-full">
          <Button asChild variant={learning ? "outline" : "default"} className="flex-1 border-0 px-8 text-base">
            <Link to={dashboard.path} aria-current={!learning ? "page" : undefined}>
              Practice
            </Link>
          </Button>
          <Button asChild variant={learning ? "default" : "outline"} className="flex-1 border-0 px-8 text-base">
            <Link to={learnHistoryPath} aria-current={learning ? "page" : undefined}>
              Learn
            </Link>
          </Button>
        </nav>
      </header>
      <HistoryBoundary key={activity} activity={activity}>
        {learning ? <LearnHistory /> : <PracticeHistory />}
      </HistoryBoundary>
    </section>
  );
}

class HistoryBoundary extends Component<{ activity: string; children: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div>
        <p className="mt-6" role="alert">
          We couldn’t load your {this.props.activity} history.
        </p>
        <Button className="mt-4" onClick={() => this.setState({ failed: false })}>
          Try again
        </Button>
      </div>
    );
  }
}

const pageSize = 30;
const historyStep = 5;

function useToday() {
  const [today, setToday] = useState(() => localDay(Date.now()));
  useEffect(() => {
    const timer = window.setTimeout(() => setToday(localDay(Date.now())), localDay(today, 1) - Date.now());
    return () => window.clearTimeout(timer);
  }, [today]);
  return today;
}

function PracticeHistory() {
  const [{ days, animate }, setRange] = useState({ days: 14, animate: true });
  // Native selects can match :focus-visible even after a pointer click.
  const rangeInput = useRef<"pointer" | "keyboard">("pointer");
  const [visible, setVisible] = useState(historyStep);
  const today = useToday();
  const start = localDay(today, 1 - days);
  const totals = useQuery(api.practice.totals);
  const { results, status, loadMore } = usePaginatedQuery(api.practice.history, {}, { initialNumItems: pageSize });

  // The newest-first page can end halfway through a day. Finish loading the
  // chart window independently of how many history rows are visible.
  const oldest = results.at(-1);
  const needsChartData = status !== "Exhausted" && (!oldest || oldest.startedAt >= start);
  useEffect(() => {
    if (status === "CanLoadMore" && (needsChartData || visible > results.length)) loadMore(pageSize);
  }, [status, needsChartData, visible, results.length, loadMore]);

  if (totals === null) return <Navigate to="/login" replace />;
  const loading = status === "LoadingFirstPage" || totals === undefined;
  const hasMore = visible < results.length || status !== "Exhausted";

  return (
    <>
      {results.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-end gap-3">
          <label className="relative flex items-center max-sm:grow">
            <LuCalendarDays aria-hidden size={17} className="pointer-events-none absolute left-4" />
            <select
              className="min-h-11 w-full cursor-pointer appearance-none rounded-full border border-ink/20 bg-white pr-10 pl-11 text-sm font-bold hover:border-ink/45"
              aria-label="Chart date range"
              value={days}
              onPointerDown={() => {
                rangeInput.current = "pointer";
              }}
              onKeyDown={() => {
                rangeInput.current = "keyboard";
              }}
              onChange={({ currentTarget }) =>
                setRange({
                  days: Number(currentTarget.value),
                  animate: rangeInput.current === "pointer",
                })
              }
            >
              {[7, 14, 30].map((n) => (
                <option key={n} value={n}>
                  Last {n} days
                </option>
              ))}
            </select>
            <LuChevronDown aria-hidden size={17} className="pointer-events-none absolute right-4" />
          </label>
          <Button asChild className="max-sm:grow">
            <Link to={practice.path}>
              Practice <LuArrowUpRight aria-hidden size={17} />
            </Link>
          </Button>
        </div>
      )}
      {loading ? (
        <Loader className="flex-1">Loading Practice history…</Loader>
      ) : !results.length ? (
        <EmptyDashboard />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-6">
          {needsChartData ? (
            <Loader className="h-84 rounded-3xl bg-orange-50 lg:col-span-2">Loading charts…</Loader>
          ) : (
            <PracticeCharts activity={activityForPeriod(results, start, days)} animate={animate} />
          )}
          <SessionHistory
            sessions={results.slice(0, visible)}
            loading={visible > results.length}
            onMore={hasMore ? () => setVisible(visible + historyStep) : undefined}
          />
          <MovementTotals totals={totals} />
        </div>
      )}
    </>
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
              <Link to={path}>
                Start {label} <RiArrowRightLine aria-hidden />
              </Link>
            </Button>
          </section>
        ))}
      </div>
    </>
  );
}
