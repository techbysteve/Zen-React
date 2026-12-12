import { PilatesImages } from "../pilatesposedata/PilatesImages";
import { PilatesInstructions } from "../pilatesposedata/PilatesInstructions";
import { YogaImages } from "../yogaposedata/YogaImages";
import { YogaInstructions } from "../yogaposedata/YogaInstructions";

export const disciplines = ["Yoga", "Pilates"] as const;
export const difficulties = ["Beginner", "Intermediate", "Advanced"] as const;
export type Discipline = (typeof disciplines)[number];
export type Difficulty = (typeof difficulties)[number];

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

export type JointAngle = {
  landmarks: readonly [number, number, number];
  startAbove: number;
  targetBelow: number;
};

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
export const rightCurl = pilatesExercise("pilates-right-curl", "Right Curl", "Beginner", {
  landmarks: [12, 14, 16], startAbove: 160, targetBelow: 30,
});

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

  rightCurl,
  pilatesExercise("pilates-left-curl", "Left Curl", "Beginner", {
    landmarks: [11, 13, 15], startAbove: 160, targetBelow: 30,
  }),
  pilatesExercise("pilates-lateral-raise", "Lateral Raise", "Beginner", {
    landmarks: [13, 11, 23], startAbove: 77, targetBelow: 10,
  }),

  pilatesExercise("pilates-lunges", "Lunges", "Intermediate", {
    landmarks: [23, 25, 27], startAbove: 175, targetBelow: 95,
  }),
  pilatesExercise("pilates-side-lunge", "Side Lunge", "Intermediate", {
    landmarks: [23, 24, 26], startAbove: 110, targetBelow: 90,
  }),
  pilatesExercise("pilates-squats", "Squats", "Intermediate", {
    landmarks: [23, 25, 27], startAbove: 175, targetBelow: 89,
  }),

  pilatesExercise("pilates-tricep-kickback", "Tricep Kickback", "Advanced", {
    landmarks: [11, 13, 15], startAbove: 172, targetBelow: 82,
  }),
  pilatesExercise("pilates-plie-squat", "Plie Squat", "Advanced", {
    landmarks: [23, 25, 27], startAbove: 177, targetBelow: 97,
  }),
] as const;

export type Movement = (typeof movements)[number];
export type MovementId = Movement["id"];
export type YogaPose = Extract<Movement, { discipline: "Yoga" }>;

export function hasIndividualLesson(movement: Movement) {
  return movement.discipline === "Yoga" || movement.id === rightCurl.id;
}
