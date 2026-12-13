import { RiAndroidFill, RiArrowRightLine, RiArrowRightUpLine, RiDoubleQuotesL, RiPlayCircleLine } from "react-icons/ri";
import { Link } from "react-router-dom";
import { about, dashboard, learn, practice, tutorials, userGuide } from "../../app/navigation";
import yoga from "../../shared/assets/5184243.jpg";
import { Button } from "../../shared/ui/button";
import { ExternalLink } from "../../shared/ui/ExternalLink";
import { FeedbackExample } from "./FeedbackExample";

const features = [
  { ...learn, description: "Pick a single movement or follow a guided sequence at your level." },
  { ...practice, description: "Switch between movements in a session. Zen keeps track of each round or repetition." },
  { ...dashboard, description: "Sign in to revisit completed lessons and compare your practice sessions over time." },
];

const researchUrl = "https://tianjindaxuexuebao.com/details.php?id=DOI:10.17605/OSF.IO/FXSQE";
const androidAppUrl = "https://github.com/techbysteve/Zen-React/releases/latest/download/app-release-signed.apk";

function detectAndroidApp() {
  if (typeof document === "undefined") return false;

  // Only the initial TWA launch carries the package referrer. Keep it across reloads in this tab.
  const fromZen = /^android-app:\/\/app\.zen\.twa(?:\/|$)/.test(document.referrer);
  const key = "zen.androidApp";
  try {
    if (fromZen) sessionStorage.setItem(key, "1");
    return fromZen || sessionStorage.getItem(key) === "1";
  } catch {
    return fromZen;
  }
}

const inAndroidApp = detectAndroidApp();

export default function Landing() {
  return (
    <div className="page-width">
      <section className="grid items-center pt-12 md:grid-cols-2 md:py-10">
        <div>
          <h1 className="text-5xl leading-[1.1] font-extrabold tracking-tight text-balance lg:text-7xl">
            Yoga and Pilates <span className="text-rust">at your pace.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/80">
            Learn a new pose or refine a familiar movement. Zen uses your camera to give you live feedback on your form.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 max-sm:[&_a]:px-4">
            <Button asChild>
              <Link to={tutorials.path}>
                <RiPlayCircleLine aria-hidden size={20} /> Browse tutorials
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={about.path}>
                About Zen <RiArrowRightLine aria-hidden size={18} />
              </Link>
            </Button>
          </div>
          <p className="mt-4 text-sm text-ink/75">Watch tutorials without an account or camera.</p>
          {!inAndroidApp && (
            <ExternalLink
              href={androidAppUrl}
              className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-rust underline decoration-peach decoration-2 underline-offset-4 hover:decoration-current"
            >
              <RiAndroidFill aria-hidden size={20} /> Download for Android (APK)
            </ExternalLink>
          )}
        </div>
        <img src={yoga} alt="" width="2000" height="2000" className="mx-auto w-full max-w-xl" />
      </section>
      <section aria-label="Explore Zen" className="grid gap-8 border-t border-ink/15 py-10 sm:grid-cols-3">
        {features.map(({ label, path, description }) => (
          <div key={path}>
            <h2 className="text-xl font-extrabold">
              <Link to={path} className="inline-flex min-h-11 items-center gap-2 hover:text-rust">
                {label} <RiArrowRightLine aria-hidden className="text-rust" />
              </Link>
            </h2>
            <p className="mt-1 max-w-xs leading-relaxed text-ink/80">{description}</p>
          </div>
        ))}
      </section>

      <FeedbackExample />

      <section className="grid gap-8 py-14 md:grid-cols-2 md:items-center lg:gap-20 lg:py-24">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">The research behind Zen</h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink/80">
            When you practice at home, how can you tell if your pose matches the one on screen? Our team at the
            Albertian Institute of Science and Technology in Kochi explored that question with a webcam and computer
            vision.
          </p>
          <p className="mt-4 max-w-lg leading-relaxed text-ink/80">
            In our 2022 study, we used MoveNet to locate 17 points on the body and trained a model to recognize Yoga
            poses from their positions. For Pilates, we used MediaPipe to measure changes in joint angles and count
            repetitions.
          </p>
        </div>
        <div className="border-l-4 border-peach pl-6 sm:pl-8">
          <p className="text-sm font-bold text-rust">
            Journal of Tianjin University Science and Technology · June 2022
          </p>
          <p className="my-4 text-xl leading-snug font-bold text-balance sm:text-2xl">
            <cite className="not-italic">
              Computer-Assisted Training System for Yoga and Pilates Using Computer Vision Methods
            </cite>
          </p>
          <ExternalLink
            href={researchUrl}
            className="inline-flex min-h-11 items-center gap-2 font-bold underline decoration-peach decoration-2 underline-offset-4 hover:text-rust"
          >
            Read the paper <RiArrowRightUpLine aria-hidden size={20} />
          </ExternalLink>
        </div>
      </section>

      <figure className="rounded-3xl bg-orange-50 px-6 py-12 text-center sm:py-16">
        <RiDoubleQuotesL aria-hidden size={48} className="mx-auto mb-4 text-rust" />
        <blockquote className="mx-auto max-w-3xl text-2xl leading-snug font-bold tracking-tight text-balance sm:text-4xl">
          Health is the greatest gift, contentment the greatest wealth, faithfulness the best relationship
        </blockquote>
        <figcaption className="mt-6 font-semibold text-rust">— Buddha</figcaption>
      </figure>

      <section className="flex flex-wrap items-center justify-between gap-6 pt-12 pb-6 sm:pt-16 sm:pb-10">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Ready for your first session?</h2>
          <p className="mt-2 max-w-xl leading-relaxed text-ink/80">
            Set up your phone or computer so your whole body fits in the frame. You can try a lesson without creating an
            account.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link to={learn.path}>
              Choose a lesson <RiArrowRightLine aria-hidden size={18} />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to={userGuide.path}>User guide</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
