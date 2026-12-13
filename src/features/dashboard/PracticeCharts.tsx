import {
  Bar,
  BarChart,
  CartesianGrid,
  matchByDataKey,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { disciplines, type Discipline } from "../movements/levels";
import { disciplineColors, formatDuration, type activityForPeriod } from "./activity";

type Activity = ReturnType<typeof activityForPeriod>;
type ChartProps = { activity: Activity; animate: boolean };

const chartMotion = {
  animationDuration: 600,
  animationEasing: "ease",
} as const;
const matchDay = matchByDataKey("date");

const tick = { fontSize: 12, fill: "#75646e", fontWeight: 600 };
const dateLabel = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const dayLabel = new Intl.DateTimeFormat(undefined, { weekday: "short" });

function Key({ discipline }: { discipline: Discipline }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-bold">
      <span className="size-2.5 rounded-full" style={{ backgroundColor: disciplineColors[discipline] }} />
      {discipline}
    </span>
  );
}

function DailyTime({ activity: { daily, duration, activeDays }, animate }: ChartProps) {
  const unit = daily.every((day) => day.Yoga + day.Pilates < 60_000) ? 1000 : 60_000;
  const data = daily.map((day) => ({ ...day, Yoga: day.Yoga / unit, Pilates: day.Pilates / unit }));

  return (
    <section className="min-w-0 rounded-3xl border border-ink/10 bg-[#fff9f4] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold">Practice time</h2>
        <div className="flex gap-4">
          {disciplines.map((discipline) => (
            <Key key={discipline} discipline={discipline} />
          ))}
        </div>
      </div>
      <p aria-live="polite" className="mt-2 flex flex-wrap items-baseline gap-x-3">
        <strong className="text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl">
          {formatDuration(duration)}
        </strong>
        <span className="text-sm font-semibold text-ink/65">
          {activeDays} active {activeDays === 1 ? "day" : "days"}
        </span>
      </p>
      <div className="mt-6 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 6, bottom: 0, left: 0 }}
            barCategoryGap="20%"
            title="Daily practice time by discipline"
          >
            <CartesianGrid vertical={false} stroke="#e6dcd8" strokeDasharray="4 4" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tick={tick}
              tickMargin={10}
              interval="equidistantPreserveEnd"
              minTickGap={14}
              tickFormatter={(value) => (daily.length === 7 ? dayLabel.format(value) : dateLabel.format(value))}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={tick}
              width={42}
              tickCount={5}
              tickFormatter={(value) => `${value}${unit === 1000 ? "s" : "m"}`}
            />
            <Tooltip
              cursor={{ fill: "#39253309", radius: 6 }}
              isAnimationActive={false}
              separator=" · "
              labelFormatter={(value) => dateLabel.format(Number(value))}
              formatter={(value, name) => [formatDuration(Math.round(Number(value) * unit)), name]}
              contentStyle={{
                border: "none",
                borderRadius: 14,
                padding: "10px 14px",
                boxShadow: "0 4px 20px #3925331a",
                fontWeight: 700,
                fontSize: 13,
              }}
              itemStyle={{ color: "var(--color-ink)", paddingBottom: 0 }}
            />
            {disciplines.map((discipline) => (
              <Bar
                key={discipline}
                dataKey={discipline}
                stackId="time"
                fill={disciplineColors[discipline]}
                maxBarSize={36}
                radius={[6, 6, 0, 0]}
                animationMatchBy={matchDay}
                isAnimationActive={animate ? "auto" : false}
                {...chartMotion}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function SessionMix({ activity: { counts, daily }, animate }: ChartProps) {
  const total = counts.Yoga + counts.Pilates;
  const slices = disciplines.map((name) => ({ name, count: counts[name], fill: disciplineColors[name] }));
  return (
    <section className="relative flex flex-col overflow-hidden rounded-3xl bg-ink p-5 text-white sm:p-7">
      <svg
        aria-hidden="true"
        viewBox="0 0 240 200"
        className="pointer-events-none absolute -right-10 -bottom-16 w-64 fill-none stroke-peach/10"
      >
        {Array.from({ length: 12 }, (_, i) => {
          const transform = `rotate(${i * -5} 185 150)`;
          return <ellipse key={transform} cx="185" cy="150" rx={80 + i * 8} ry={36 + i * 6} transform={transform} />;
        })}
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold">Session mix</h2>
        <p className="text-sm font-semibold text-white/75">
          {dateLabel.format(daily[0].date)} – {dateLabel.format(daily[daily.length - 1].date)}
        </p>
      </div>
      <div className="relative mt-4 flex grow flex-wrap items-center justify-evenly gap-5 sm:gap-7">
        <div className="relative grid size-36 shrink-0 place-items-center sm:size-44 xl:size-48">
          <div className="absolute inset-0" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart accessibilityLayer={false}>
                <Pie
                  data={slices}
                  dataKey="count"
                  nameKey="name"
                  startAngle={90}
                  endAngle={-270}
                  innerRadius="74%"
                  outerRadius="100%"
                  stroke="none"
                  paddingAngle={4}
                  cornerRadius={5}
                  animationBegin={50}
                  isAnimationActive={animate ? "auto" : false}
                  {...chartMotion}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center">
            <strong className="block text-4xl font-extrabold tabular-nums">{total}</strong>
            <span className="text-sm text-white/75">{total === 1 ? "session" : "sessions"}</span>
          </p>
        </div>
        <dl className="flex flex-col justify-center gap-5 sm:gap-7">
          {slices.map(({ name, count }) => (
            <div key={name}>
              <dt>
                <Key discipline={name} />
              </dt>
              <dd className="mt-1 flex items-baseline gap-2 tabular-nums">
                <strong className="text-2xl font-extrabold">{count}</strong>
                <span className="text-sm font-semibold text-white/75">{Math.round((count / total) * 100)}%</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function PracticeCharts({ activity, animate }: ChartProps) {
  if (!activity.activeDays) {
    return (
      <p className="rounded-3xl bg-orange-50 px-6 py-12 text-center font-semibold lg:col-span-2">
        No saved sessions in the last {activity.daily.length} days. Your earlier sessions are below.
      </p>
    );
  }
  return (
    <>
      <DailyTime activity={activity} animate={animate} />
      <SessionMix activity={activity} animate={animate} />
    </>
  );
}
