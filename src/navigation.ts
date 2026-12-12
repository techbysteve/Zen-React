import { difficulties, disciplines } from "./movements/levels";

export const learn = { label: "Learn", path: "/selection-learn" };
export const individualLessonPath = "/learn/:movementId";
export const practice = { label: "Practice", path: "/selection-practice" };
export const dashboard = { label: "Dashboard", path: "/dashboard" };
export const tutorials = { label: "Tutorials", path: "/tutorials" };
export const userGuide = { label: "User guide", path: "/instructions" };
export const about = { label: "About", path: "/about" };

// Keep the original Learn URLs without loading movement images in the app shell.
export const guidedSequences = disciplines.flatMap((discipline) =>
  difficulties.map((difficulty) => ({
    discipline,
    difficulty,
    path: `/${discipline}-learn-${difficulty}`.toLowerCase(),
  })),
);
export type GuidedSequence = (typeof guidedSequences)[number];
