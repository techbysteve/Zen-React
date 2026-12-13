import { lazy, useState } from "react";
import { Link, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { ConvexAuthProvider, useAuthActions } from "@convex-dev/auth/react";
import { ConvexReactClient, useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import notFoundImage from "./rip.jpg";
import { AppLayout } from "./AppLayout";
import type { Account } from "../features/account/account";
import { PageLoader } from "../shared/ui/PageLoader";
import { Button } from "../shared/ui/button";
import { useGuestResult } from "../features/progress/guestResult";
import {
  about,
  dashboard,
  guestResultPath,
  guidedSequences,
  individualLessonPath,
  learn,
  practice,
  practiceLevels,
  tutorials,
  userGuide,
} from "./navigation";
import About from "../features/about/About";
import GuestResultPage from "../features/progress/GuestResultPage";
import Landing from "../features/landing/Landing";
import { usePracticeSession, type SavePractice } from "../features/practice/session";
import Tutorials from "../features/tutorials/Tutorials";
import UserGuide from "../features/user-guide/UserGuide";

const LessonRoute = lazy(() => import("../features/learn/LessonRoute"));
const PracticeRoute = lazy(() => import("../features/practice/PracticeRoute"));
const MovementCatalog = lazy(() => import("../features/movements/MovementCatalog"));
const AccountPage = lazy(() => import("../features/account/AccountPage"));
const Dashboard = lazy(() => import("../features/dashboard/Dashboard"));

const convexUrl = import.meta.env.VITE_CONVEX_URL;
const client = convexUrl ? new ConvexReactClient(convexUrl) : null;

function Unavailable({ title, image, children }: { title: string; image?: string; children: string }) {
  return (
    <section className={`mx-auto max-w-xl px-6 text-center ${image ? "py-10" : "py-20"}`}>
      <h1 className="text-3xl font-bold">{title}</h1>
      {image && (
        <img src={image} alt="" width={2000} height={2000} className="mx-auto mt-6 w-full max-w-64 sm:max-w-96" />
      )}
      <p className="my-6">{children}</p>
      <Button asChild>
        <Link to="/">Back to Zen</Link>
      </Button>
    </section>
  );
}

// A session may resolve after the guest screen has already mounted. Once a
// signed-in person uses it, leave the activity when that account goes away.
function ActivitySession({ accountId }: { accountId?: string }) {
  const [owner, setOwner] = useState(accountId);
  if (owner && owner !== accountId) return <Navigate to="/" replace />;
  if (!owner && accountId) setOwner(accountId);
  return <Outlet />;
}

function AccountRoutes({ account }: { account?: Account }) {
  const result = useGuestResult();
  if (account) return <Navigate to={result ? guestResultPath : dashboard.path} replace />;
  return (
    <>
      {result && (
        <p className="mx-auto mt-6 max-w-md px-6 text-center">
          Your result is waiting in this tab. Signing in won’t save it.{" "}
          <Link className="font-bold text-rust underline underline-offset-4" to={guestResultPath} replace>
            Back to result
          </Link>
        </p>
      )}
      <Outlet />
    </>
  );
}

type AppRoutesProps = {
  account?: Account;
  loading?: boolean;
  savePractice?: SavePractice;
};

function AppRoutes({ account, loading = false, savePractice }: AppRoutesProps) {
  const practiceSession = usePracticeSession(account?.id, savePractice);
  const loadingAccount = <PageLoader>Loading account…</PageLoader>;
  return (
    <Routes>
      <Route element={<AppLayout account={account} />}>
        <Route index element={<Landing />} />
        <Route path={about.path} element={<About />} />
        <Route path="aboutus" element={<Navigate to={about.path} replace />} />
        <Route path={tutorials.path} element={<Tutorials />} />
        <Route path={userGuide.path} element={<UserGuide />} />
        <Route path={learn.path} element={<MovementCatalog />} />
        <Route path={guestResultPath} element={loading ? loadingAccount : <GuestResultPage account={account} />} />
        <Route element={<ActivitySession accountId={account?.id} />}>
          <Route element={loading ? loadingAccount : <Outlet />}>
            <Route path={individualLessonPath} element={<LessonRoute accountId={account?.id} />} />
            {guidedSequences.map((sequence) => (
              <Route
                key={sequence.path}
                path={sequence.path}
                element={<LessonRoute accountId={account?.id} sequence={sequence} />}
              />
            ))}
          </Route>
          <Route path={practice.path} element={<PracticeRoute {...practiceSession} loading={loading} />} />
          {practiceLevels.map((level) => (
            <Route
              key={level.path}
              path={level.path}
              element={<PracticeRoute {...practiceSession} loading={loading} level={level} />}
            />
          ))}
        </Route>
        <Route
          path="*"
          element={
            <Unavailable title="404 · Page not found" image={notFoundImage}>
              Great shot, kid. That was one in a million.
            </Unavailable>
          }
        />
        <Route
          element={
            client ? (
              <Outlet />
            ) : (
              <Unavailable title="Sign-in is unavailable">
                You can still use Tutorials, Learn and Practice as a guest.
              </Unavailable>
            )
          }
        >
          <Route element={<AccountRoutes account={account} />}>
            <Route path="login" element={<AccountPage mode="login" />} />
            <Route path="signup" element={<AccountPage mode="signup" />} />
            <Route path="forgot-password" element={<AccountPage mode="forgot" />} />
            <Route path="validate-email" element={<AccountPage mode="validate" />} />
            <Route path="reset-password" element={<AccountPage mode="reset" />} />
          </Route>
          <Route
            path={dashboard.path}
            element={
              loading ? loadingAccount : account ? <Dashboard key={account.id} /> : <Navigate to="/login" replace />
            }
          />
        </Route>
      </Route>
    </Routes>
  );
}

function ConnectedApp() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signOut } = useAuthActions();
  const savePractice = useMutation(api.practice.save);
  const user = useQuery(api.users.current, isAuthenticated ? {} : "skip");
  return (
    <AppRoutes
      savePractice={user ? (summary) => savePractice({ expectedUserId: user.id, summary }) : undefined}
      loading={isLoading || (isAuthenticated && user === undefined)}
      account={isAuthenticated && user ? { ...user, signOut } : undefined}
    />
  );
}

export default function App() {
  if (!client) return <AppRoutes />;
  return (
    <ConvexAuthProvider client={client} api={api.auth}>
      <ConnectedApp />
    </ConvexAuthProvider>
  );
}
