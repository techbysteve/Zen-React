import { useState, useSyncExternalStore } from "react";
import { useConvexConnectionState } from "convex/react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LiveMovement } from "../../camera/LiveMovement";
import { Button } from "../../components/ui/button";
import { ActivitySummary, resultsForDiscipline } from "../../movements/ActivitySummary";
import { movements, sequenceMovements, type Movement } from "../../movements/catalog";
import { keepGuestResult } from "../../movements/guestResult";
import { difficulties, type Difficulty, type Discipline } from "../../movements/levels";
import type { SaveStatus } from "../../movements/saveProgress";
import { dashboard, guestResultPath, practice } from "../../navigation";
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
        results={resultsForDiscipline(totals, discipline)}
        details={<SessionDetails summary={summary} />}
      >
        <SessionActions status={saveStatus} online={online} retry={retry} newSession={newSession} />
      </ActivitySummary>
    );
  }

  function finishSession() {
    const guestSummary = finish();
    if (guestSummary) {
      keepGuestResult({ summary: guestSummary });
      navigate(guestResultPath, { replace: true });
    }
  }

  return (
    <LiveMovement
      movement={movement}
      count={totals[movement.id]}
      onEarn={earn}
      headerAction={<Button onClick={finishSession}>Finish session</Button>}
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

type SessionActionsProps = {
  status?: SaveStatus;
  online: boolean;
  retry: () => void;
  newSession: () => void;
};

function SessionActions({ status, online, retry, newSession }: SessionActionsProps) {
  if (!status) return <Button onClick={newSession}>New session</Button>;
  if (status === "saving") return <SavingSession />;

  const saved = status === "saved";
  return (
    <>
      {saved ? <p role="status">Session saved to your Dashboard.</p> : (
        <p role="alert" className="text-rust">
          {status === "failed"
            ? online ? "We couldn’t confirm the save. Please try again." : "You’re offline. Reconnect to save your session."
            : `Session not saved. ${status.rejection}`}
        </p>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {status === "failed" && <Button disabled={!online} onClick={retry}>Retry save</Button>}
        {saved && <Button asChild><Link to={dashboard.path}>View Dashboard</Link></Button>}
        <Button variant="outline" onClick={newSession}>
          {saved ? "New session" : "Discard and start over"}
        </Button>
      </div>
    </>
  );
}

function SavingSession() {
  const { isWebSocketConnected } = useConvexConnectionState();
  return (
    <p role="status">
      {isWebSocketConnected
        ? "Saving your session…"
        : "Waiting for a connection. Keep this page open while Zen reconnects to save your session."}
    </p>
  );
}
