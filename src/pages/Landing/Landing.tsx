import { Link } from "react-router-dom";
import { RiArrowRightLine, RiPlayCircleLine } from "react-icons/ri";
import yoga from "../../assets/5184243.jpg";
import { Button } from "../../components/ui/button";

export default function Landing() {
  return (
    <div className="mx-auto max-w-7xl px-6 lg:px-10">
      <section className="grid items-center pt-12 md:grid-cols-2 md:py-10">
        <div>
          <h1 className="text-5xl leading-[1.1] font-extrabold tracking-tight text-balance lg:text-7xl">
            Yoga and Pilates <span className="text-rust">at your pace.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/80">
            Learn a new pose or refine a familiar movement. Zen uses your camera
            to give you live feedback on your form.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/aboutus">About Zen <RiArrowRightLine aria-hidden size={18} /></Link>
            </Button>
            <Button asChild variant="outline">
              <a href="https://youtu.be/HMg_S0wZCpE">
                <RiPlayCircleLine aria-hidden size={20} /> Watch demo
              </a>
            </Button>
          </div>
        </div>
        <img src={yoga} alt="" width="2000" height="2000" className="mx-auto w-full max-w-xl" />
      </section>
      <section aria-label="Explore Zen" className="grid gap-8 border-t border-ink/15 py-10 sm:grid-cols-3">
        {[
          ["Learn", "/selection-learn", "Follow step-by-step instructions for Yoga poses and Pilates exercises."],
          ["Practice", "/selection-practice", "Choose a movement and count your rounds or repetitions."],
          ["Dashboard", "/dashboard", "Sign in to see your saved progress across both disciplines."],
        ].map(([title, path, description]) => (
          <div key={path}>
            <h2 className="text-xl font-extrabold">
              <Link to={path} className="inline-flex min-h-11 items-center gap-2 hover:text-rust">
                {title} <RiArrowRightLine aria-hidden className="text-rust" />
              </Link>
            </h2>
            <p className="mt-1 max-w-xs leading-relaxed text-ink/80">{description}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
