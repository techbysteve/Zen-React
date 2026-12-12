import { Link } from "react-router-dom";
import { RiArrowRightLine, RiBookOpenLine, RiTimerLine } from "react-icons/ri";
import { Button } from "../../components/ui/button";
import { learn, practice } from "../../navigation";

const activities = [
  { ...learn, icon: RiBookOpenLine, description: "Follow a lesson to learn a Yoga pose or Pilates exercise." },
  { ...practice, icon: RiTimerLine, description: "Choose a movement and count your rounds or repetitions." },
];

export default function Dashboard() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Your Dashboard</h1>
      <p className="mt-4 text-lg text-ink/80">No saved progress yet. Choose where to begin.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {activities.map(({ path, label, description, icon: Icon }) => (
          <section key={path} className="flex flex-col items-start rounded-2xl bg-orange-50 p-7">
            <Icon aria-hidden size={32} className="text-rust" />
            <h2 className="mt-5 text-2xl font-extrabold">{label}</h2>
            <p className="mt-2 mb-6 grow leading-relaxed">{description}</p>
            <Button asChild>
              <Link to={path}>Start {label} <RiArrowRightLine aria-hidden /></Link>
            </Button>
          </section>
        ))}
      </div>
    </section>
  );
}
