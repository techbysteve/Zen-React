import { useState, useSyncExternalStore } from "react";
import { useConvexConnectionState } from "convex/react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LiveMovement } from "../camera/LiveMovement";
import { PageLoader } from "../../shared/ui/PageLoader";
import { Button } from "../../shared/ui/button";
import { Loader } from "../../shared/ui/loader";
import { ActivitySummary } from "../progress/ActivitySummary";
import { movements, sequenceMovements, type Movement } from "../movements/catalog";
import { discardGuestResult, keepGuestResult } from "../progress/guestResult";
import { difficulties, type Difficulty, type Discipline } from "../movements/levels";
import type { SaveStatus } from "../progress/saveProgress";
import { dashboard, guestResultPath, practice } from "../../app/navigation";
import MovementCatalog from "../movements/MovementCatalog";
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
  loading: boolean;
  level?: { difficulty: Difficulty; discipline: Discipline };
};

export default function PracticeRoute({
  loading,
  level,
  session,
  start,
  select,
  earn,
  finish,
  retry,
  reset,
}: PracticeProps) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const online = useSyncExternalStore(subscribeToConnection, () => navigator.onLine);
  const [tracking, setTracking] = useState(false);

  if (!session) {
    // An offline launch can’t resolve the account. Show the disabled catalog
    // until we reconnect, then wait for the account before allowing a start.
    if (online && loading) return <PageLoader>Loading account…</PageLoader>;

    // Old bookmarks suggest a movement, but never turn on the camera.
    const choices = level && sequenceMovements(level);
    const initialMovement = choices?.find(({ id }) => id === params.get("movement")) ?? choices?.[0];
    function onStart(movement: Movement) {
      if (!navigator.onLine) return;
      discardGuestResult();
      start(movement);
      setTracking(true);
    }
    return (
      <MovementCatalog key={initialMovement?.id} initialMovement={initialMovement} practice={{ online, onStart }} />
    );
  }

  const { movement, summary, saveStatus, totals } = session;
  const { discipline } = movement;
  if (summary) {
    function newSession() {
      reset();
      navigate(practice.path, { replace: true });
    }
    return (
      <ActivitySummary result={{ summary }}>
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

  // Release the camera on disconnect. Reconnecting alone must not reopen it.
  if (!online && tracking) setTracking(false);

  return (
    <LiveMovement
      movement={movement}
      count={totals[movement.id]}
      onEarn={earn}
      headerAction={<Button onClick={finishSession}>Finish session</Button>}
      startAction={
        !tracking &&
        (online ? (
          <Button variant="accent" onClick={() => setTracking(true)}>
            Resume session
          </Button>
        ) : (
          <p role="status" className="px-6 text-center font-bold text-white">
            Practice paused. Reconnect to the internet to resume your session.
          </p>
        ))
      }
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
                  <option key={id} value={id}>
                    {name}
                  </option>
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
      {saved ? (
        <p role="status">Session saved to your Dashboard.</p>
      ) : (
        <p role="alert" className="text-rust">
          {status === "failed"
            ? online
              ? "We couldn’t confirm the save. Please try again."
              : "You’re offline. Reconnect to save your session."
            : `Session not saved. ${status.rejection}`}
        </p>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {status === "failed" && (
          <Button disabled={!online} onClick={retry}>
            Retry save
          </Button>
        )}
        {saved && (
          <Button asChild>
            <Link to={dashboard.path}>View Dashboard</Link>
          </Button>
        )}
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
    <Loader>
      {isWebSocketConnected
        ? "Saving your session…"
        : "Waiting for a connection. Keep this page open while Zen reconnects to save your session."}
    </Loader>
  );
}
