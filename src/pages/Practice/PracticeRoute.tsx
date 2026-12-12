import { useState, useSyncExternalStore } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LiveMovement } from "../../camera/LiveMovement";
import { Button } from "../../components/ui/button";
import { ActivitySummary, movementResults } from "../../movements/ActivitySummary";
import { movements, sequenceMovements, type Movement } from "../../movements/catalog";
import { difficulties, type Difficulty, type Discipline } from "../../movements/levels";
import { dashboard, practice } from "../../navigation";
import MovementCatalog from "../MovementCatalog";
import { SessionDetails } from "./SessionDetails";
import type { usePracticeSession } from "./session";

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

export default function PracticeRoute({ level, session, start, select, earn, finish, retry, reset }: PracticeProps) {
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

  const { movement, summary, saveStatus, totals } = session;
  const { discipline } = movement;
  if (summary) {
    function newSession() {
      reset();
      navigate(practice.path, { replace: true });
    }
    return (
      <ActivitySummary
        title="Session summary"
        subtitle={`Practice · ${discipline}`}
        results={movementResults(totals, discipline)}
        details={<SessionDetails startedAt={summary.startedAt} durationMs={summary.durationMs} />}
      >
        {saveStatus === "saving" && <p role="status">Saving your session…</p>}
        {saveStatus === "saved" && <p role="status">Session saved to your Dashboard.</p>}
        {saveStatus === "failed" && (
          <p role="alert" className="text-rust">
            {online ? "We couldn’t confirm the save. Please try again." : "You’re offline. Reconnect to save your session."}
          </p>
        )}
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {saveStatus === "failed" && <Button disabled={!online} onClick={retry}>Retry save</Button>}
          {saveStatus === "saved" && <Button asChild><Link to={dashboard.path}>View Dashboard</Link></Button>}
          <Button variant={saveStatus ? "outline" : "default"} disabled={saveStatus === "saving"} onClick={newSession}>
            {saveStatus === "failed" ? "Discard and start over" : "New session"}
          </Button>
        </div>
      </ActivitySummary>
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
