import { useSearchParams } from "react-router-dom";
import { movements, noPoseClass, type Movement } from "../movements/catalog";
import type { Difficulty } from "../movements/levels";

export function practicePath(movement: Movement) {
  const { discipline, difficulty, id } = movement;
  const path = `/${discipline}-practice-${difficulty}`.toLowerCase();
  return `${path}?movement=${id}`;
}

// Old bookmarks have no movement. Also ignore IDs for a different model or level.
export function useInitialMovementIndex(level: readonly { id: string }[]) {
  const [params] = useSearchParams();
  const id = params.get("movement");
  return Math.max(0, level.findIndex((movement) => movement.id === id));
}

// The legacy Yoga dropdown and image lookup use asset keys as names.
export function yogaLevel(difficulty: Difficulty) {
  const poses = movements
    .filter((movement) => movement.discipline === "Yoga")
    .filter((pose) => pose.difficulty === difficulty);

  return {
    poseList: poses.map(({ id, key }) => ({ id, name: key })),
    classNumbers: {
      ...Object.fromEntries(poses.map(({ key, classIndex }) => [key, classIndex])),
      no_pose: noPoseClass[difficulty],
    },
  };
}

export function pilatesLevel(difficulty: Difficulty) {
  return movements
    .filter((movement) => movement.discipline === "Pilates")
    .filter((exercise) => exercise.difficulty === difficulty);
}
