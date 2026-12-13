import type { SessionSummary } from "./results";

export function SessionDetails({ summary }: { summary: SessionSummary }) {
  const { startedAt, durationMs } = summary;
  const date = new Date(startedAt);
  const seconds = Math.floor(durationMs / 1000);
  return (
    <span className="mt-2 block text-sm tabular-nums text-ink/80">
      <time dateTime={date.toISOString()}>{date.toLocaleString()}</time>
      <span className="block">
        Duration: {Math.floor(seconds / 60)} min {seconds % 60} s
      </span>
    </span>
  );
}
