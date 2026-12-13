import { useState } from "react";
import { RiArrowRightLine } from "react-icons/ri";
import { Button } from "../components/ui/button";
import { movements, type Movement } from "./catalog";
import { movementReference } from "./reference";
import { difficulties, type Discipline } from "./levels";

const levels = ["All levels", ...difficulties] as const;

type MovementSelectorProps = {
  discipline: Discipline;
  onSelect: (movement: Movement) => void;
};

export function MovementSelector({ discipline, onSelect }: MovementSelectorProps) {
  const [level, setLevel] = useState<(typeof levels)[number]>("All levels");
  const results = movements.filter((movement) =>
    movement.discipline === discipline && (level === "All levels" || movement.difficulty === level)
  );

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink/15 pt-6">
        <div role="group" aria-label="Difficulty" className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          {levels.map((option) => (
            <Button
              key={option}
              type="button"
              variant={level === option ? "default" : "outline"}
              aria-pressed={level === option}
              className="px-3 sm:px-5"
              onClick={() => setLevel(option)}
            >
              {option}
            </Button>
          ))}
        </div>
        <p role="status" className="text-sm font-bold text-ink/75">
          {results.length} {discipline === "Yoga" ? "Yoga poses" : "Pilates exercises"}
        </p>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {results.map((movement) => (
          <li key={movement.id}>
            <button
              type="button"
              className="pressable group w-full cursor-pointer rounded-2xl text-left"
              onClick={() => onSelect(movement)}
            >
              <span className="block aspect-[4/3] rounded-2xl bg-orange-50 p-4 transition-colors group-hover:bg-orange-100">
                <img
                  src={movementReference(movement).image}
                  alt=""
                  loading="lazy"
                  className="size-full object-contain mix-blend-multiply"
                />
              </span>
              <span className="mt-3 flex items-center justify-between gap-1 font-extrabold group-hover:text-rust sm:text-lg">
                {movement.name}
                <RiArrowRightLine className="shrink-0 text-rust" aria-hidden size={18} />
              </span>
              <span className="mt-1 block text-sm text-ink/75">{movement.difficulty}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
