import { Link } from "react-router-dom";
import { RiArrowRightLine, RiPlayCircleLine } from "react-icons/ri";
import yoga from "../../assets/5184243.jpg";
import { Button } from "../../components/ui/button";
import { about, dashboard, learn, practice, tutorials } from "../../navigation";

const features = [
  { ...learn, description: "Follow step-by-step instructions for Yoga poses and Pilates exercises." },
  { ...practice, description: "Choose a movement and count your rounds or repetitions." },
  { ...dashboard, description: "Sign in to see your saved progress across both disciplines." },
];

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
          <div className="mt-8 flex flex-wrap gap-3 max-sm:[&_a]:px-4">
            <Button asChild>
              <Link to={tutorials.path}><RiPlayCircleLine aria-hidden size={20} /> Browse tutorials</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={about.path}>About Zen <RiArrowRightLine aria-hidden size={18} /></Link>
            </Button>
          </div>
          <p className="mt-4 text-sm text-ink/75">Watch tutorials without an account or camera.</p>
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
    </div>
  );
}
