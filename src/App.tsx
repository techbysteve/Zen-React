import { lazy, Suspense } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { Button } from "./components/ui/button";
import { hasFirebase } from "./legacy/config";
import Landing from "./pages/Landing/Landing";

const Session = lazy(() => import("./legacy/Session"));
const PrivateRoute = lazy(async () => ({
  default: (await import("./legacy/Session")).PrivateRoute,
}));
const LegacyStyles = lazy(() => import("./legacy/LegacyStyles"));
const AboutUsLanding = lazy(() => import("./pages/AboutUsLanding/AboutUsLanding"));
const Login = lazy(() => import("./pages/Login/Login"));
const Signup = lazy(() => import("./pages/Signup/Signup"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword/ForgotPassword"));
const FourOhFour = lazy(() => import("./pages/FourOhFour/FourOhFour"));

const privateScreens = {
  dashboard: lazy(() => import("./pages/Dashboard/Dashboard")),
  tutorials: lazy(() => import("./pages/Tutorials/Tutorials")),
  instructions: lazy(() => import("./pages/Instructions/Instructions")),
  about: lazy(() => import("./pages/AboutUs/AboutUs")),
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
      <p className="my-6">Account features haven’t been set up on this site yet. You can still explore Zen and watch the demo.</p>
      <Button asChild><Link to="/">Back to Zen</Link></Button>
    </section>
  );
}

export default function App() {
  return (
    <Suspense fallback={<p role="status" className="p-6">Loading Zen…</p>}>
      <Routes>
        <Route element={hasFirebase ? <Session /> : <AppShell />}>
          <Route index element={<Landing />} />
          <Route element={<LegacyStyles />}>
            <Route path="aboutus" element={<AboutUsLanding />} />
            <Route path="*" element={<FourOhFour />} />
          </Route>
          <Route element={hasFirebase ? <LegacyStyles /> : <Unavailable />}>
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
    </Suspense>
  );
}
