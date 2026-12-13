import { Link } from "react-router-dom";
import { RiArrowRightLine, RiPlayCircleLine } from "react-icons/ri";
import lotus from "../../assets/lotus.png";
import { ExternalLink } from "../../components/ExternalLink";
import { Button } from "../../components/ui/button";
import { userGuide } from "../../navigation";

const team = [
  {
    name: "Steve Boby George",
    role: "Front-end and back-end developer",
    avatar: 46752437,
    links: {
      Email: "mailto:stevebobygeorge@gmail.com",
      GitHub: "https://github.com/steve-cse",
      Discord: "https://discord.com/users/423151091874660354",
    },
  },
  {
    name: "Sanjay Jaimy",
    role: "Front-end developer",
    avatar: 34451677,
    links: {
      Email: "mailto:sanjujaimy@gmail.com",
      GitHub: "https://github.com/petergade2000",
      LinkedIn: "https://in.linkedin.com/in/sanjayjaimy",
      Instagram: "https://www.instagram.com/sanjayjaimy",
    },
  },
  {
    name: "Edwin Daji",
    role: "AI and machine learning specialist",
    avatar: 70021493,
    links: {
      Email: "mailto:edwin.daji@gmail.com",
      GitHub: "https://github.com/RisingPhoenix-2000",
      LinkedIn: "https://in.linkedin.com/in/edwin-daji-3217771b6",
    },
  },
  {
    name: "Agnel Antony",
    role: "CSS developer",
    avatar: 74443619,
    links: {
      Email: "mailto:agnel.antony2000@gmail.com",
      GitHub: "https://github.com/imAgnel",
      LinkedIn: "https://in.linkedin.com/in/agnel-antony",
    },
  },
];

export default function About() {
  return (
    <article className="page-width py-12 sm:py-16">
      <header className="flex items-center justify-between gap-8">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">About Zen</h1>
          <p className="mt-5 text-lg leading-relaxed text-ink/80">
            Zen helps you learn Yoga poses and Pilates exercises at home.
            Start with a video, then use your camera in Learn or Practice
            to get feedback on your form as you move.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <ExternalLink href="https://youtu.be/HMg_S0wZCpE"><RiPlayCircleLine aria-hidden size={20} /> Watch demo</ExternalLink>
            </Button>
            <Button asChild variant="outline">
              <Link to={userGuide.path}>User guide <RiArrowRightLine aria-hidden /></Link>
            </Button>
          </div>
        </div>
        <img src={lotus} alt="" className="mr-8 hidden w-40 md:block" />
      </header>

      <section className="my-12 border-y border-ink/15 py-10">
        <h2 className="text-2xl font-extrabold">How Zen works</h2>
        <p className="mt-3 max-w-3xl leading-relaxed">
          Zen uses MoveNet for Yoga and MediaPipe for Pilates to locate points such as
          your shoulders, hips, and knees. It compares their positions on your device
          to the movement you chose. The app runs on React, uses Convex Auth for accounts, and is hosted on Vercel.
        </p>
      </section>

      <section>
        <h2 className="mb-6 text-2xl font-extrabold">Meet the team</h2>
        <ul className="grid gap-6 sm:grid-cols-2">
          {team.map(({ name, avatar, role, links }) => (
            <li key={name} className="flex items-start gap-4">
              <img
                src={`https://avatars.githubusercontent.com/u/${avatar}?v=4`}
                alt=""
                className="size-16 shrink-0 rounded-full bg-orange-50 md:size-20"
              />
              <div>
                <h3 className="text-lg font-bold">{name}</h3>
                <p className="text-sm text-ink/75">{role}</p>
                <div className="flex flex-wrap gap-x-4">
                  {Object.entries(links).map(([label, href]) => (
                    <ExternalLink
                      key={label}
                      href={href}
                      aria-label={`${label} for ${name}`}
                      className="py-2 text-sm font-bold text-rust hover:underline"
                    >
                      {label}
                    </ExternalLink>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-12 border-t border-ink/15 pt-8 text-sm leading-loose [&_a]:underline">
        <h2 className="text-lg font-extrabold">Artwork credits</h2>
        <p>
          Flaticon icons by <ExternalLink href="https://www.flaticon.com/free-icons/excercise">monkik</ExternalLink> (exercise),{" "}
          Freepik (<ExternalLink href="https://www.flaticon.com/free-icons/lotus">lotus</ExternalLink> and{" "}
          <ExternalLink href="https://www.flaticon.com/free-icons/resistance-band">resistance band</ExternalLink>), and{" "}
          <ExternalLink href="https://www.flaticon.com/free-icons/rotate">Pixel perfect</ExternalLink> (rotate).
          Illustration by <ExternalLink href="https://www.freepik.com/vectors/no-connection">storyset on Freepik</ExternalLink>.
        </p>
      </footer>
    </article>
  );
}
