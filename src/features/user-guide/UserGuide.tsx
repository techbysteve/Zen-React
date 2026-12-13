import { Link } from "react-router-dom";
import { RiArrowRightLine, RiFilePdf2Line } from "react-icons/ri";
import manual from "./manual.pdf";
import { ExternalLink } from "../../shared/ui/ExternalLink";
import { Button } from "../../shared/ui/button";
import { sequenceTargets } from "../movements/levels";
import { tutorials } from "../../app/navigation";

export default function UserGuide() {
  return (
    <article className="page-width py-12 leading-relaxed sm:py-16">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">User guide</h1>
        <Button asChild variant="outline">
          <ExternalLink href={manual}>
            <RiFilePdf2Line aria-hidden size={20} /> Open original PDF
          </ExternalLink>
        </Button>
      </header>

      <section className="my-8 rounded-2xl bg-orange-50 p-6">
        <h2 className="text-2xl font-extrabold">Watch a demonstration</h2>
        <p className="mt-2 mb-5">
          Open Tutorials and search for a Yoga pose or Pilates exercise by name. Choose a video to see the player. You
          can watch without signing in or using your camera.
        </p>
        <Button asChild>
          <Link to={tutorials.path}>
            Browse tutorials <RiArrowRightLine aria-hidden />
          </Link>
        </Button>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold">Get live feedback</h2>
        <p>
          Use a phone, tablet, or computer with a camera, an internet connection, and a browser with JavaScript enabled.
          You can start without an account.
        </p>
        <ol className="list-decimal space-y-3 pl-5 marker:font-bold marker:text-rust">
          <li>
            Choose <strong>Learn</strong> or <strong>Practice</strong>, then select Yoga or Pilates. In Learn, choose a
            guided sequence or an individual lesson. In Practice, choose a movement.
          </li>
          <li>
            Select <strong>Open camera</strong> in Learn or <strong>Start session</strong> in Practice. Allow camera
            access when prompted. Step back until your whole body is in view.
          </li>
          <li>
            Guided sequences advance after {sequenceTargets.Yoga} rounds per Yoga pose or {sequenceTargets.Pilates}{" "}
            repetitions per Pilates exercise. In an individual lesson, select <strong>Mark as complete</strong> when
            you’re ready after your first round or repetition.
          </li>
          <li>
            In Practice, change poses or exercises across levels. Completed rounds and repetitions stay in your session.
            Switching clears any unfinished hold or repetition. Select <strong>Finish session</strong> to close your
            camera and see your totals. Start a new session to change disciplines.
          </li>
        </ol>
        <p>
          To open your private Dashboard, sign in with Google or create an account with your email and password. Open
          the verification link in the same browser. Use <strong>Forgot password?</strong> on the sign-in screen to
          request a reset link.
        </p>
      </section>

      <section className="mt-8 space-y-4 border-t border-ink/15 pt-8">
        <h2 className="text-2xl font-extrabold">Install Zen</h2>
        <p>
          On a computer or Android device, look for the install option in your browser’s address bar or menu. On iPhone
          or iPad, open Zen in Safari, tap Share, then choose Add to Home Screen.
        </p>
        <p className="text-sm text-ink/75">
          The original May 2022 PDF includes detailed system requirements and installation instructions. Some screens
          and account requirements have changed since then.
        </p>
      </section>
    </article>
  );
}
