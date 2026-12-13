import { cn } from "../../shared/lib/utils";
import { disciplines, type Discipline } from "./levels";

type DisciplineSwitchProps = {
  label: string;
  value: Discipline;
  onChange: (value: Discipline) => void;
  className: string;
  light?: boolean;
};

export function DisciplineSwitch({ label, value, onChange, className, light }: DisciplineSwitchProps) {
  return (
    <fieldset
      aria-label={label}
      className={cn("discipline-switch relative grid grid-cols-2 rounded-full p-1 text-sm font-bold", className)}
    >
      {disciplines.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          className="min-h-11 cursor-pointer rounded-full px-5 hover:bg-ink/5"
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
      {/* Clip the selected labels with the pill so contrast holds throughout the slide. */}
      <span
        aria-hidden
        className={`discipline-selection pointer-events-none absolute inset-1 grid grid-cols-2 items-center text-center ${light ? "bg-white" : "bg-ink text-white"}`}
      >
        {disciplines.map((option) => (
          <span key={option}>{option}</span>
        ))}
      </span>
    </fieldset>
  );
}
