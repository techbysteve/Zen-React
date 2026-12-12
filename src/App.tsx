import { lazy, Suspense, useState } from "react";
import { Link, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { ConvexAuthProvider, useAuthActions } from "@convex-dev/auth/react";
import { ConvexReactClient, useConvexAuth, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { AppShell, type Account } from "./components/AppShell";
import { Button } from "./components/ui/button";
import { about, chairLessonPath, dashboard, learn, practice, rightCurlLessonPath, tutorials, userGuide } from "./navigation";
import Landing from "./pages/Landing/Landing";

const LegacyStyles = lazy(() => import("./legacy/LegacyStyles"));
const About = lazy(() => import("./pages/About/About"));
const Tutorials = lazy(() => import("./pages/Tutorials/Tutorials"));
const ChairPoseLesson = lazy(() => import("./pages/Learn/ChairPoseLesson"));
const RightCurlLesson = lazy(() => import("./pages/Learn/RightCurlLesson"));
const MovementCatalog = lazy(() => import("./pages/MovementCatalog"));
const UserGuide = lazy(() => import("./pages/UserGuide/UserGuide"));
const AccountPage = lazy(() => import("./pages/Account/AccountPage"));
const Dashboard = lazy(() => import("./pages/Dashboard/Dashboard"));
const FourOhFour = lazy(() => import("./pages/FourOhFour/FourOhFour"));

const activities = {
  "yoga-learn-beginner": lazy(() => import("./pages/Learn/Yoga/Yoga-Learn-Beginner")),
  "yoga-learn-intermediate": lazy(() => import("./pages/Learn/Yoga/Yoga-Learn-Intermediate")),
  "yoga-learn-advanced": lazy(() => import("./pages/Learn/Yoga/Yoga-Learn-Advanced")),
  "pilates-learn-beginner": lazy(() => import("./pages/Learn/Pilates/Pilates-Learn-Beginner")),
  "pilates-learn-intermediate": lazy(() => import("./pages/Learn/Pilates/Pilates-Learn-Intermediate")),
  "pilates-learn-advanced": lazy(() => import("./pages/Learn/Pilates/Pilates-Learn-Advanced")),
  "yoga-practice-beginner": lazy(() => import("./pages/Practice/Yoga/Yoga-Practice-Beginner")),
  "yoga-practice-intermediate": lazy(() => import("./pages/Practice/Yoga/Yoga-Practice-Intermediate")),
  "yoga-practice-advanced": lazy(() => import("./pages/Practice/Yoga/Yoga-Practice-Advanced")),
  "pilates-practice-beginner": lazy(() => import("./pages/Practice/Pilates/Pilates-Practice-Beginner")),
  "pilates-practice-intermediate": lazy(() => import("./pages/Practice/Pilates/Pilates-Practice-Intermediate")),
  "pilates-practice-advanced": lazy(() => import("./pages/Practice/Pilates/Pilates-Practice-Advanced")),
};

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
  if (owner && owner !== accountId) return <Navigate to="/" replace />;
  if (!owner && accountId) setOwner(accountId);
  return <Outlet />;
}

function AppRoutes({ account, loading = false }: { account?: Account; loading?: boolean }) {
  return (
    <Suspense fallback={<p role="status" className="p-6">Loading Zen…</p>}>
      <Routes>
        <Route element={<AppShell account={account} />}>
          <Route index element={<Landing />} />
          <Route path={about.path} element={<About />} />
          <Route path="aboutus" element={<Navigate to={about.path} replace />} />
          <Route path={tutorials.path} element={<Tutorials />} />
          <Route path={userGuide.path} element={<UserGuide />} />
          <Route path={learn.path} element={<MovementCatalog mode="Learn" />} />
          <Route path={practice.path} element={<MovementCatalog mode="Practice" />} />
          <Route element={<ActivitySession accountId={account?.id} />}>
            <Route path={chairLessonPath} element={<ChairPoseLesson />} />
            <Route path={rightCurlLessonPath} element={<RightCurlLesson />} />
            <Route element={<LegacyStyles />}>
              {Object.entries(activities).map(([path, Screen]) => (
                <Route key={path} path={path} element={<Screen />} />
              ))}
            </Route>
          </Route>
          <Route element={<LegacyStyles />}>
            <Route path="*" element={<FourOhFour />} />
          </Route>
          <Route element={client ? <Outlet /> : <Unavailable />}>
            <Route element={account ? <Navigate to={dashboard.path} replace /> : <Outlet />}>
              <Route path="login" element={<AccountPage mode="login" />} />
              <Route path="signup" element={<AccountPage mode="signup" />} />
              <Route path="forgot-password" element={<AccountPage mode="forgot" />} />
              <Route path="validate-email" element={<AccountPage mode="validate" />} />
              <Route path="reset-password" element={<AccountPage mode="reset" />} />
            </Route>
            <Route path={dashboard.path} element={
              loading ? <p role="status" className="p-6">Loading account…</p>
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
  const user = useQuery(api.users.current, isAuthenticated ? {} : "skip");
  return (
    <AppRoutes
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
