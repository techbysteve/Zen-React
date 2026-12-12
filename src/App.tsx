import { lazy, Suspense, useEffect, useState } from "react";
import { Link, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { ConvexAuthProvider, useAuthActions } from "@convex-dev/auth/react";
import { ConvexReactClient, useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { AppShell, type Account } from "./components/AppShell";
import { Button } from "./components/ui/button";
import { discardGuestResult, readGuestResult } from "./movements/guestResult";
import { about, dashboard, guestResultPath, guidedSequences, individualLessonPath, learn, practice, practiceLevels, tutorials, userGuide } from "./navigation";
import { usePracticeSession, type SavePractice } from "./pages/Practice/session";
import Landing from "./pages/Landing/Landing";

const LegacyStyles = lazy(() => import("./legacy/LegacyStyles"));
const About = lazy(() => import("./pages/About/About"));
const Tutorials = lazy(() => import("./pages/Tutorials/Tutorials"));
const LessonRoute = lazy(() => import("./pages/Learn/LessonRoute"));
const PracticeRoute = lazy(() => import("./pages/Practice/PracticeRoute"));
const MovementCatalog = lazy(() => import("./pages/MovementCatalog"));
const UserGuide = lazy(() => import("./pages/UserGuide/UserGuide"));
const AccountPage = lazy(() => import("./pages/Account/AccountPage"));
const GuestResultPage = lazy(() => import("./pages/GuestResultPage"));
const Dashboard = lazy(() => import("./pages/Dashboard/Dashboard"));
const FourOhFour = lazy(() => import("./pages/FourOhFour/FourOhFour"));

const convexUrl = import.meta.env.VITE_CONVEX_URL;
const client = convexUrl ? new ConvexReactClient(convexUrl) : null;

function Unavailable() {
  return (
    <section className="mx-auto max-w-xl px-6 py-20 text-center">
      <h1 className="text-3xl font-bold">Sign-in is unavailable</h1>
      <p className="my-6">You can still use Tutorials, Learn and Practice as a guest.</p>
      <Button asChild><Link to="/">Back to Zen</Link></Button>
    </section>
  );
}

// A session may resolve after the guest screen has already mounted. Once a
// signed-in person uses it, leave the activity when that account goes away.
function ActivitySession({ accountId }: { accountId?: string }) {
  const [owner, setOwner] = useState(accountId);
  useEffect(() => discardGuestResult(), []);
  if (owner && owner !== accountId) return <Navigate to="/" replace />;
  if (!owner && accountId) setOwner(accountId);
  return <Outlet />;
}

function AccountRoutes({ account }: { account?: Account }) {
  const [result] = useState(readGuestResult);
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
  const loadingAccount = <p role="status" className="p-6">Loading account…</p>;
  return (
    <Suspense fallback={<p role="status" className="p-6">Loading Zen…</p>}>
      <Routes>
        <Route element={<AppShell account={account} />}>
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
                <Route key={sequence.path} path={sequence.path} element={<LessonRoute accountId={account?.id} sequence={sequence} />} />
              ))}
            </Route>
            <Route element={loading && !practiceSession.session ? loadingAccount : <Outlet />}>
              <Route path={practice.path} element={<PracticeRoute {...practiceSession} />} />
              {practiceLevels.map((level) => (
                <Route key={level.path} path={level.path} element={<PracticeRoute {...practiceSession} level={level} />} />
              ))}
            </Route>
          </Route>
          <Route element={<LegacyStyles />}>
            <Route path="*" element={<FourOhFour />} />
          </Route>
          <Route element={client ? <Outlet /> : <Unavailable />}>
            <Route element={<AccountRoutes account={account} />}>
              <Route path="login" element={<AccountPage mode="login" />} />
              <Route path="signup" element={<AccountPage mode="signup" />} />
              <Route path="forgot-password" element={<AccountPage mode="forgot" />} />
              <Route path="validate-email" element={<AccountPage mode="validate" />} />
              <Route path="reset-password" element={<AccountPage mode="reset" />} />
            </Route>
            <Route path={dashboard.path} element={
              loading ? loadingAccount
                : account ? <Dashboard key={account.id} />
                : <Navigate to="/login" replace />
            } />
          </Route>
        </Route>
      </Routes>
    </Suspense>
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
