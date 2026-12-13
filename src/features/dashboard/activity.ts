import type { SessionSummary } from "../progress/results";

export const disciplineColors = { Yoga: "#ed8052", Pilates: "#9981cf" };

export const historyDate = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function localDay(timestamp: number, offset = 0) {
  const date = new Date(timestamp);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset).getTime();
}

export function activityForPeriod(sessions: SessionSummary[], start: number, days: number) {
  const daily = Array.from({ length: days }, (_, index) => ({
    date: localDay(start, index),
    Yoga: 0,
    Pilates: 0,
    sessions: 0,
  }));
  const byDate = new Map(daily.map((day) => [day.date, day]));
  const counts = { Yoga: 0, Pilates: 0 };
  let duration = 0;
  for (const { startedAt, discipline, durationMs } of sessions) {
    if (startedAt < start) break;
    const day = byDate.get(localDay(startedAt));
    if (!day) continue;
    day[discipline] += durationMs;
    day.sessions++;
    counts[discipline]++;
    duration += durationMs;
  }
  return { daily, counts, duration, activeDays: daily.filter((day) => day.sessions > 0).length };
}

export function formatDuration(ms: number) {
  if (ms > 0 && ms < 1000) return "<1s";
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  if (minutes >= 60) return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  if (!minutes) return `${seconds}s`;
  return seconds % 60 ? `${minutes}m ${seconds % 60}s` : `${minutes}m`;
}
