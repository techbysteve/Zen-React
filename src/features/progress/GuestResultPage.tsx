import { useState } from "react";
import { useConvexConnectionState, useMutation } from "convex/react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../../../convex/_generated/api";
import type { Account } from "../account/account";
import { Button } from "../../shared/ui/button";
import { Loader } from "../../shared/ui/loader";
import { ActivitySummary } from "./ActivitySummary";
import { discardGuestResult, saveGuestResult, useGuestResult, type GuestResult } from "./guestResult";
import { dashboard, learn, learnHistoryPath, practice } from "../../app/navigation";

export default function GuestResultPage({ account }: { account?: Account }) {
  const guest = useGuestResult();
  const [{ activity, history }] = useState(() =>
    guest && "completion" in guest.result
      ? { activity: learn, history: learnHistoryPath }
      : { activity: practice, history: dashboard.path },
  );
  const [discarded, setDiscarded] = useState(false);

  if (!guest) return <Navigate replace to={discarded ? activity.path : account ? history : "/"} />;

  const { status, submittedBy } = guest;
  const available = import.meta.env.VITE_CONVEX_URL && !guest.memoryOnly;
  const wrongAccount = submittedBy && submittedBy !== account?.id;

  function discard() {
    setDiscarded(true);
    discardGuestResult();
  }

  return (
    <ActivitySummary result={guest.result}>
      {status === "saving" ? (
        <Saving />
      ) : (
        <>
          {!account && (
            <p>
              {available
                ? "Sign in to choose whether to save this result. Keep this tab open until you decide."
                : "Saving is unavailable. You can still use Zen as a guest."}
            </p>
          )}
          {wrongAccount ? (
            <p role="alert" className="mt-3 text-rust">
              To retry, sign in with the account ending in {submittedBy.slice(-6)}.
            </p>
          ) : (
            account && (
              <>
                <p className="wrap-anywhere">
                  Save this result to {activity.label} history for <strong>{account.label}</strong>?
                </p>
                <p className="mt-1 text-sm text-ink/70">Account ending in {account.id.slice(-6)}</p>
                {status && (
                  <p role="alert" className="mt-3 text-rust">
                    {status === "failed"
                      ? "We couldn’t confirm the save. Check your connection and try again."
                      : status.rejection}
                  </p>
                )}
              </>
            )
          )}
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {!account && available && (
              <Button asChild>
                <Link to="/login">Sign in to save</Link>
              </Button>
            )}
            {account && !wrongAccount && <ConfirmSave guest={guest} account={account} activity={activity.label} />}
            <Button variant="outline" onClick={discard}>
              Discard result
            </Button>
          </div>
        </>
      )}
    </ActivitySummary>
  );
}

function Saving() {
  const { isWebSocketConnected } = useConvexConnectionState();
  return <Loader>{isWebSocketConnected ? "Saving…" : "Keep this tab open while Zen reconnects."}</Loader>;
}

function ConfirmSave({ guest, account, activity }: { guest: GuestResult; account: Account; activity: string }) {
  const saveLesson = useMutation(api.learn.save);
  const saveSession = useMutation(api.practice.save);

  function confirm() {
    const { result } = guest;
    const expectedUserId = account.id;
    void saveGuestResult(guest, expectedUserId, () =>
      "summary" in result
        ? saveSession({ expectedUserId, summary: result.summary })
        : saveLesson({ expectedUserId, completion: result.completion }),
    );
  }

  return <Button onClick={confirm}>{guest.status ? "Retry save" : `Save to ${activity} history`}</Button>;
}
