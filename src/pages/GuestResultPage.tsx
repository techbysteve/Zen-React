import { useState } from "react";
import { useConvexConnectionState, useMutation } from "convex/react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import type { Account } from "../components/AppShell";
import { Button } from "../components/ui/button";
import { ActivitySummary, resultsForDiscipline } from "../movements/ActivitySummary";
import { movements } from "../movements/catalog";
import { canRestoreGuestResult, discardGuestResult, readGuestResult, type GuestResult } from "../movements/guestResult";
import { saveProgress, type SaveStatus } from "../movements/saveProgress";
import { dashboard, learn, learnHistoryPath, practice } from "../navigation";
import { SessionDetails } from "./Practice/SessionDetails";

export default function GuestResultPage({ account }: { account?: Account }) {
  const [result] = useState(readGuestResult);
  if (!result) return <Navigate replace to={account ? dashboard.path : "/"} />;

  const actions = account
    ? <ConfirmSave key={account.id} account={account} result={result} />
    : <SignInToSave result={result} />;

  if ("summary" in result) {
    const { summary } = result;
    return (
      <ActivitySummary
        title="Session summary"
        subtitle={`Practice · ${summary.discipline}`}
        results={resultsForDiscipline(summary.totals, summary.discipline)}
        details={<SessionDetails summary={summary} />}
      >
        {actions}
      </ActivitySummary>
    );
  }

  const { completion, stepTimes } = result;
  const completed = completion.results.map(({ movementId, count }, index) => ({
    movement: movements.find(m => m.id === movementId)!,
    count,
    completedAt: new Date(stepTimes[index]),
  }));
  const { discipline, difficulty } = completed[0].movement;
  return (
    <ActivitySummary
      title={completion.kind === "guided" ? "Guided sequence complete" : "Lesson complete"}
      subtitle={`Learn · ${discipline} · ${difficulty}`}
      results={completed}
    >
      {actions}
    </ActivitySummary>
  );
}

function Discard({ result }: { result: GuestResult }) {
  return (
    <Button asChild variant="outline">
      <Link replace to={"summary" in result ? practice.path : learn.path} onClick={() => discardGuestResult(result)}>
        Discard result
      </Link>
    </Button>
  );
}

function SignInToSave({ result }: { result: GuestResult }) {
  const available = import.meta.env.VITE_CONVEX_URL && canRestoreGuestResult();
  return (
    <>
      <p>
        {available
          ? "Sign in to choose whether to save this result. Keep this tab open until you decide."
          : "Saving is unavailable. You can still use Zen as a guest."}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {available && <Button asChild><Link to="/login">Sign in to save</Link></Button>}
        <Discard result={result} />
      </div>
    </>
  );
}

function ConfirmSave({ account, result }: { account: Account; result: GuestResult }) {
  const saveLesson = useMutation(api.learn.save);
  const saveSession = useMutation(api.practice.save);
  const { isWebSocketConnected } = useConvexConnectionState();
  const [status, setStatus] = useState<SaveStatus>();
  const activity = "summary" in result ? practice : learn;

  async function confirm() {
    setStatus("saving");
    const expectedUserId = account.id;
    const outcome = await saveProgress(() => "summary" in result
      ? saveSession({ expectedUserId, summary: result.summary })
      : saveLesson({ expectedUserId, completion: result.completion }));
    if (outcome === "saved") discardGuestResult(result);
    setStatus(outcome);
  }

  if (status === "saved") {
    return <Navigate replace to={activity === learn ? learnHistoryPath : dashboard.path} />;
  }

  return (
    <>
      <p className="wrap-anywhere">
        Save this result to {activity.label} history for <strong>{account.label}</strong>?
      </p>
      <p className="mt-1 text-sm text-ink/70">Account ending in {account.id.slice(-6)}</p>
      {status === "saving" ? (
        <p role="status" className="mt-4">
          {isWebSocketConnected ? "Saving…" : "Keep this tab open while Zen reconnects."}
        </p>
      ) : (
        <>
          {status && (
            <p role="alert" className="mt-3 text-rust">
              {status === "failed" ? "We couldn’t confirm the save. Check your connection and try again." : status.rejection}
            </p>
          )}
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Button onClick={confirm}>{status ? "Retry save" : `Save to ${activity.label} history`}</Button>
            <Discard result={result} />
          </div>
        </>
      )}
    </>
  );
}
