import { PilatesImages } from "../pilatesposedata/PilatesImages";
import { PilatesInstructions } from "../pilatesposedata/PilatesInstructions";
import { YogaImages } from "../yogaposedata/YogaImages";
import { YogaInstructions } from "../yogaposedata/YogaInstructions";
import type { Difficulty, Discipline } from "./levels";

type PoseKey = Exclude<keyof typeof YogaImages, "no_pose">;
type ExerciseName = Exclude<keyof typeof PilatesImages, "No Pose">;

// The classifier for each difficulty includes a background class. Its index
// varies, so a pose's position in a sequence is not its classifier output.
export const noPoseClass = { Beginner: 3, Intermediate: 1, Advanced: 5 } as const;

function yogaPose<Id extends string>(
  id: Id,
  name: string,
  key: PoseKey,
  difficulty: Difficulty,
  classIndex: number,
) {
  return {
    id, name, key, difficulty, classIndex,
    discipline: "Yoga",
    image: YogaImages[key],
    instructions: YogaInstructions[key][0],
  } as const;
}

type JointLandmarks = readonly [number, number, number];

export type JointAngle = {
  landmarks: JointLandmarks;
  low: number;
  high: number;
  direction: "increasing" | "decreasing";
  targetBend?: { landmarks: JointLandmarks; below: number };
};

// Pose Landmarker indices, with the measured joint in the middle.
const rightElbow = [12, 14, 16] as const;
const leftElbow = [11, 13, 15] as const;
const leftShoulder = [13, 11, 23] as const;
const leftKnee = [23, 25, 27] as const;
const rightHip = [23, 24, 26] as const;

function pilatesExercise<Id extends string>(
  id: Id,
  name: ExerciseName,
  difficulty: Difficulty,
  angle: JointAngle,
) {
  return {
    id, name, difficulty, angle,
    discipline: "Pilates",
    image: PilatesImages[name],
    instructions: PilatesInstructions[name][0],
  } as const;
}

// Keep IDs independent of the labels, asset keys and order of each sequence.
export const movements = [
  yogaPose("yoga-chair", "Chair Pose", "chair", "Beginner", 0),
  yogaPose("yoga-cobra", "Cobra Pose", "cobra", "Beginner", 1),
  yogaPose("yoga-goddess", "Goddess Pose", "goddess_pose", "Beginner", 2),
  yogaPose("yoga-tree", "Tree Pose", "tree", "Beginner", 4),
  yogaPose("yoga-triangle", "Triangle Pose", "triangle", "Beginner", 5),

  yogaPose("yoga-camel", "Camel Pose", "camel", "Intermediate", 0),
  yogaPose("yoga-plank", "Plank Pose", "plank", "Intermediate", 2),
  yogaPose("yoga-upward-dog", "Upward Dog", "upward_dog", "Intermediate", 3),
  yogaPose("yoga-warrior-1", "Warrior 1", "warrior1", "Intermediate", 4),
  yogaPose("yoga-warrior-2", "Warrior 2", "warrior2", "Intermediate", 5),

  yogaPose("yoga-bound-ankle", "Bound Ankle Pose", "bound_ankle", "Advanced", 0),
  yogaPose("yoga-bridge", "Bridge Pose", "bridge", "Advanced", 1),
  yogaPose("yoga-down-dog", "Down Dog", "down_dog", "Advanced", 2),
  yogaPose("yoga-gate", "Gate Pose", "gate", "Advanced", 3),
  yogaPose("yoga-half-moon", "Half Moon Pose", "half_moon", "Advanced", 4),

  pilatesExercise("pilates-right-curl", "Right Curl", "Beginner", {
    landmarks: rightElbow, low: 30, high: 160, direction: "decreasing",
  }),
  pilatesExercise("pilates-left-curl", "Left Curl", "Beginner", {
    landmarks: leftElbow, low: 30, high: 160, direction: "decreasing",
  }),
  pilatesExercise("pilates-lateral-raise", "Lateral Raise", "Beginner", {
    landmarks: leftShoulder, low: 10, high: 77, direction: "increasing",
  }),

  pilatesExercise("pilates-lunges", "Lunges", "Intermediate", {
    landmarks: leftKnee, low: 95, high: 175, direction: "decreasing",
  }),
  pilatesExercise("pilates-side-lunge", "Side Lunge", "Intermediate", {
    landmarks: rightHip, low: 90, high: 110, direction: "increasing",
    // A wide stance alone opens the right hip. Require a bend on the left too.
    targetBend: { landmarks: leftKnee, below: 160 },
  }),
  pilatesExercise("pilates-squats", "Squats", "Intermediate", {
    landmarks: leftKnee, low: 89, high: 175, direction: "decreasing",
  }),

  pilatesExercise("pilates-tricep-kickback", "Tricep Kickback", "Advanced", {
    landmarks: leftElbow, low: 82, high: 172, direction: "increasing",
  }),
  pilatesExercise("pilates-plie-squat", "Plie Squat", "Advanced", {
    landmarks: leftKnee, low: 97, high: 177, direction: "decreasing",
  }),
] as const;

export type Movement = (typeof movements)[number];
export type MovementId = Movement["id"];
export type YogaPose = Extract<Movement, { discipline: "Yoga" }>;
export type PilatesExercise = Extract<Movement, { discipline: "Pilates" }>;

export function sequenceMovements({ discipline, difficulty }: { discipline: Discipline; difficulty: Difficulty }) {
  return movements.filter((movement) => movement.discipline === discipline && movement.difficulty === difficulty);
}
