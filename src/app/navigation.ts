import { difficulties, disciplines } from "../features/movements/levels";

export const learn = { label: "Learn", path: "/selection-learn" };
export const individualLessonPath = "/learn/:movementId";
export const practice = { label: "Practice", path: "/selection-practice" };
export const guestResultPath = "/guest-result";
export const dashboard = { label: "Dashboard", path: "/dashboard" };
export const learnHistoryPath = `${dashboard.path}?view=learn`;
export const tutorials = { label: "Tutorials", path: "/tutorials" };
export const userGuide = { label: "User guide", path: "/instructions" };
export const about = { label: "About", path: "/about" };

// Keep the original URLs without loading movement images in the app shell.
const levels = disciplines.flatMap((discipline) => difficulties.map((difficulty) => ({ discipline, difficulty })));
export const guidedSequences = levels.map(({ discipline, difficulty }) => ({
  discipline,
  difficulty,
  path: `/${discipline}-learn-${difficulty}`.toLowerCase(),
}));
export const practiceLevels = levels.map(({ discipline, difficulty }) => ({
  discipline,
  difficulty,
  path: `/${discipline}-practice-${difficulty}`.toLowerCase(),
}));
export type GuidedSequence = (typeof guidedSequences)[number];
