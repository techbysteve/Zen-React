export const disciplines = ["Yoga", "Pilates"] as const;
export const difficulties = ["Beginner", "Intermediate", "Advanced"] as const;
export type Discipline = (typeof disciplines)[number];
export type Difficulty = (typeof difficulties)[number];

export const roundMs = 10_000;
export const sequenceTargets = { Yoga: 6, Pilates: 12 } as const;
export const progressUnits = { Yoga: "round", Pilates: "repetition" } as const;
