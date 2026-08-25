import {
  AGE_STAGES,
  type AgeStage,
  type DogCard,
  type DogStats,
} from "./types";

export interface AgeProfile {
  stage: AgeStage;
  count: number;
  avg: DogStats;
  avgPower: number;
  topStat: keyof DogStats;
}

const STAT_KEYS: (keyof DogStats)[] = [
  "cuteness",
  "energy",
  "friendliness",
  "stamina",
  "fluffiness",
  "intelligence",
];

/**
 * Average the 6 stats across all caught dogs of each age stage.
 * Only stages with at least one caught dog are returned, in canonical
 * Puppy→Senior order.
 */
export function buildAgeProfiles(cards: DogCard[]): AgeProfile[] {
  return AGE_STAGES.flatMap((stage) => {
    const group = cards.filter((c) => c.estimatedAgeStage === stage);
    if (group.length === 0) return [];

    const avg = {} as DogStats;
    for (const key of STAT_KEYS) {
      const sum = group.reduce((acc, c) => acc + (c.stats[key] ?? 0), 0);
      avg[key] = Math.round(sum / group.length);
    }

    const avgPower = Math.round(
      STAT_KEYS.reduce((acc, key) => acc + avg[key], 0) / STAT_KEYS.length,
    );

    const topStat = STAT_KEYS.reduce((best, key) =>
      avg[key] > avg[best] ? key : best,
    );

    return [{ stage, count: group.length, avg, avgPower, topStat }];
  });
}
