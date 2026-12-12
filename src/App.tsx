import { lazy, Suspense } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { SessionShell, PrivateRoute } from "./legacy/Session";
import { Button } from "./components/ui/button";
import { about, tutorials, userGuide } from "./navigation";
import Landing from "./pages/Landing/Landing";

const LegacyStyles = lazy(() => import("./legacy/LegacyStyles"));
const About = lazy(() => import("./pages/About/About"));
const Tutorials = lazy(() => import("./pages/Tutorials/Tutorials"));
const UserGuide = lazy(() => import("./pages/UserGuide/UserGuide"));
const Login = lazy(() => import("./pages/Login/Login"));
const Signup = lazy(() => import("./pages/Signup/Signup"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword/ForgotPassword"));
const FourOhFour = lazy(() => import("./pages/FourOhFour/FourOhFour"));

const privateScreens = {
  dashboard: lazy(() => import("./pages/Dashboard/Dashboard")),
  "selection-learn": lazy(() => import("./pages/SelectionLearn/SelectionLearn")),
  "selection-practice": lazy(() => import("./pages/SelectionPractice/SelectionPractice")),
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

function Unavailable() {
  return (
    <section className="mx-auto max-w-xl px-6 py-20 text-center">
      <h1 className="text-3xl font-bold">Sign-in is unavailable</h1>
      <p className="my-6">We couldn’t connect to account services. You can still explore Zen and watch the demo.</p>
      <Button asChild><Link to="/">Back to Zen</Link></Button>
    </section>
  );
}

function AccountRoutes() {
  const session = useAuth();
  if (session === null) return <Unavailable />;
  if (!session) return <p role="status">Loading account…</p>;
  return <LegacyStyles />;
}

export default function App() {
  return (
    <Suspense fallback={<p role="status" className="p-6">Loading Zen…</p>}>
      <AuthProvider>
        <Routes>
          <Route element={<SessionShell />}>
            <Route index element={<Landing />} />
            <Route path={about.path} element={<About />} />
            <Route path="aboutus" element={<Navigate to={about.path} replace />} />
            <Route path={tutorials.path} element={<Tutorials />} />
            <Route path={userGuide.path} element={<UserGuide />} />
            <Route element={<LegacyStyles />}>
              <Route path="*" element={<FourOhFour />} />
            </Route>
            <Route element={<AccountRoutes />}>
              <Route path="login" element={<Login />} />
              <Route path="signup" element={<Signup />} />
              <Route path="forgot-password" element={<ForgotPassword />} />
              <Route element={<PrivateRoute />}>
                {Object.entries(privateScreens).map(([path, Screen]) => (
                  <Route key={path} path={path} element={<Screen />} />
                ))}
              </Route>
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </Suspense>
  );
}
