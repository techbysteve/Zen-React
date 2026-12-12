import { useState, useSyncExternalStore } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { LiveMovement } from "../../camera/LiveMovement";
import { Button } from "../../components/ui/button";
import { ActivitySummary } from "../../movements/ActivitySummary";
import { movements, sequenceMovements, type Movement } from "../../movements/catalog";
import { difficulties, type Difficulty, type Discipline } from "../../movements/levels";
import { practice } from "../../navigation";
import MovementCatalog from "../MovementCatalog";
import type { PracticeSession, usePracticeSession } from "./session";

function subscribeToConnection(update: () => void) {
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  return () => {
    window.removeEventListener("online", update);
    window.removeEventListener("offline", update);
  };
}

type PracticeProps = ReturnType<typeof usePracticeSession> & {
  level?: { difficulty: Difficulty; discipline: Discipline };
};

export default function PracticeRoute({ level, session, start, select, earn, finish, reset }: PracticeProps) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const online = useSyncExternalStore(subscribeToConnection, () => navigator.onLine);
  const [tracking, setTracking] = useState(false);

  if (!session) {
    // Old bookmarks suggest a movement, but never turn on the camera.
    const choices = level && sequenceMovements(level);
    const initialMovement = choices?.find(({ id }) => id === params.get("movement")) ?? choices?.[0];
    function onStart(movement: Movement) {
      if (!navigator.onLine) return;
      start(movement);
      setTracking(true);
    }
    return <MovementCatalog key={initialMovement?.id} initialMovement={initialMovement} practice={{ online, onStart }} />;
  }

  const { movement, startedAt, finishedAt, totals } = session;
  const { discipline } = movement;
  if (finishedAt !== undefined) {
    function newSession() {
      reset();
      navigate(practice.path, { replace: true });
    }
    return (
      <SessionSummary
        discipline={discipline}
        date={new Date(startedAt)}
        durationMs={finishedAt - startedAt}
        totals={totals}
        onNewSession={newSession}
      />
    );
  }

  return (
    <LiveMovement
      movement={movement}
      count={totals[movement.id]}
      onEarn={earn}
      headerAction={<Button onClick={finish}>Finish session</Button>}
      startAction={!tracking && (
        <Button variant="accent" disabled={!online} onClick={() => setTracking(true)}>
          {online ? "Resume session" : "Connect to the internet to resume"}
        </Button>
      )}
      progressAction={
        <label className="w-full text-sm font-bold sm:ml-auto sm:w-auto">
          Change {discipline === "Yoga" ? "pose" : "exercise"}
          <select
            className="mt-1 block min-h-11 w-full rounded-xl border border-ink/25 bg-white px-3 text-base"
            value={movement.id}
            onChange={(event) => {
              const next = movements.find(({ id }) => id === event.target.value);
              if (next) select(next);
            }}
          >
            {difficulties.map((difficulty) => (
              <optgroup key={difficulty} label={difficulty}>
                {sequenceMovements({ discipline, difficulty }).map(({ id, name }) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      }
    />
  );
}

type SessionSummaryProps = {
  discipline: Discipline;
  date: Date;
  durationMs: number;
  totals: PracticeSession["totals"];
  onNewSession: () => void;
};

function SessionSummary({ discipline, date, durationMs, totals, onNewSession }: SessionSummaryProps) {
  const seconds = Math.max(0, Math.floor(durationMs / 1000));
  const results = movements.flatMap((movement) => {
    const count = totals[movement.id];
    return count === undefined ? [] : [{ movement, count }];
  });
  return (
    <ActivitySummary
      title="Session summary"
      subtitle={`Practice · ${discipline}`}
      results={results}
      details={
        <>
          <time className="mt-4 block" dateTime={date.toISOString()}>{date.toLocaleString()}</time>
          <p className="tabular-nums">Duration: {Math.floor(seconds / 60)} min {seconds % 60} s</p>
        </>
      }
    >
      <Button onClick={onNewSession}>New session</Button>
    </ActivitySummary>
  );
}
