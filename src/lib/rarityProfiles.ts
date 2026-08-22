import {
  RARITIES,
  STAT_LABELS,
  type DogCard,
  type DogStats,
  type Rarity,
} from "./types";

export interface RarityProfile {
  rarity: Rarity;
  count: number;
  /** Average of each of the 6 stats across all cards of this rarity. */
  avg: DogStats;
  /** Average of the 6 averaged stats — a rough "power" for the tier. */
  avgPower: number;
  /** The stat with the highest average for this rarity. */
  topStat: keyof DogStats;
}

const STAT_KEYS = Object.keys(STAT_LABELS) as (keyof DogStats)[];

/**
 * Groups a collection by rarity and computes the average of every stat per
 * tier. Only rarities that have at least one caught card are returned, in
 * canonical rarity order (Common → Mythic).
 */
export function buildRarityProfiles(cards: DogCard[]): RarityProfile[] {
  const profiles: RarityProfile[] = [];
  for (const rarity of RARITIES) {
    const group = cards.filter((c) => c.rarity === rarity);
    if (group.length === 0) continue;

    const avg = {} as DogStats;
    for (const k of STAT_KEYS) {
      const sum = group.reduce((s, c) => s + (c.stats?.[k] ?? 0), 0);
      avg[k] = Math.round(sum / group.length);
    }

    let topStat = STAT_KEYS[0];
    for (const k of STAT_KEYS) {
      if (avg[k] > avg[topStat]) topStat = k;
    }

    const avgPower = Math.round(
      STAT_KEYS.reduce((s, k) => s + avg[k], 0) / STAT_KEYS.length,
    );

    profiles.push({ rarity, count: group.length, avg, avgPower, topStat });
  }
  return profiles;
}
