import { useState } from "react";
import { generatePath, Link } from "react-router-dom";
import { RiArrowRightLine } from "react-icons/ri";
import { DisciplineSwitch } from "../movements/DisciplineSwitch";
import type { MovementId } from "../movements/catalog";
import { disciplines, roundMs, type Discipline } from "../movements/levels";
import { individualLessonPath } from "../../app/navigation";
import lunges from "../movements/pilates/Lunges.png";
import goddess from "../movements/yoga/goddess_pose.png";

type Example = {
  id: MovementId;
  name: string;
  image: string;
  size: number;
  landmarks: [number, number][][];
  description: string;
};

// Illustrative joint positions in each reference image's pixel coordinates.
const examples: Record<Discipline, Example> = {
  Yoga: {
    id: "yoga-goddess",
    name: "Goddess Pose",
    image: goddess,
    size: 512,
    landmarks: [
      [
        [110, 75],
        [112, 145],
        [220, 151],
        [292, 151],
        [400, 145],
        [402, 75],
      ],
      [
        [111, 460],
        [106, 324],
        [225, 311],
        [287, 311],
        [406, 324],
        [401, 460],
      ],
      [
        [220, 151],
        [225, 311],
      ],
      [
        [292, 151],
        [287, 311],
      ],
    ],
    description: `In Goddess Pose, Zen tracks the position of your raised arms and bent knees. The timer runs while Zen recognizes the pose. Every ${roundMs / 1000} seconds you hold it counts as one round.`,
  },
  Pilates: {
    id: "pilates-lunges",
    name: "Lunges",
    image: lunges,
    size: 480,
    landmarks: [
      [
        [122, 246],
        [128, 308],
        [127, 377],
      ],
      [
        [294, 298],
        [357, 282],
        [358, 374],
      ],
    ],
    description:
      "For lunges, Zen uses your hip, knee and ankle to measure the bend in your left knee. Moving from standing into a lunge counts as one repetition. Stand tall again to start the next one.",
  },
};

export function FeedbackExample() {
  const [discipline, setDiscipline] = useState<Discipline>("Yoga");
  const example = examples[discipline];

  return (
    <section className="feedback-example grid items-center gap-8 border-t border-ink/15 pt-12 md:grid-cols-2 lg:gap-20 lg:pt-20">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How live feedback works</h2>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink/80">
          Zen uses your camera to follow points on your body. Your browser processes the video on your device.
        </p>
        <DisciplineSwitch
          label="Movement example"
          value={discipline}
          onChange={setDiscipline}
          className="my-6 w-fit bg-ink/5"
        />
        {/* Reserve the taller description so the link and illustration stay put. */}
        <p aria-live="polite" aria-atomic="true" className="grid max-w-lg leading-relaxed text-ink/80">
          {disciplines.map((option) => (
            <span
              key={option}
              aria-hidden={option !== discipline}
              className="col-start-1 row-start-1 aria-hidden:invisible"
            >
              {examples[option].description}
            </span>
          ))}
        </p>
        <Link
          to={generatePath(individualLessonPath, { movementId: example.id })}
          className="mt-4 inline-flex min-h-11 items-center gap-2 font-bold text-rust hover:underline"
        >
          Try {example.name} <RiArrowRightLine aria-hidden size={20} />
        </Link>
      </div>
      <figure className="rounded-3xl bg-orange-50 p-6 sm:p-8 md:order-first">
        <div className="mx-auto grid max-w-96" aria-hidden>
          {disciplines.map((option) => (
            <TrackingIllustration key={option} example={examples[option]} active={discipline === option} />
          ))}
        </div>
        <figcaption className="text-center text-sm font-semibold">{example.name} · Example tracking points</figcaption>
      </figure>
    </section>
  );
}

function TrackingIllustration({ example, active }: { example: Example; active: boolean }) {
  const { image, size, landmarks } = example;
  return (
    <div className="tracking-illustration relative col-start-1 row-start-1 bg-orange-50" data-active={active}>
      <img src={image} width={size} height={size} alt="" loading="lazy" className="w-full mix-blend-multiply" />
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${size} ${size}`}
        className="absolute inset-0 size-full stroke-ink"
        strokeWidth="3"
      >
        {landmarks.map((points) => (
          <g key={points.join(" ")}>
            <polyline points={points.join(" ")} fill="none" />
            {points.map(([x, y]) => (
              <circle key={`${x},${y}`} cx={x} cy={y} r="7" fill="white" />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
