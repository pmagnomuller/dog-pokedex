import { SIZES, STAT_LABELS, type DogCard, type DogStats, type Size } from "./types";

export interface SizeProfile {
  size: Size;
  count: number;
  avg: DogStats;
  avgPower: number;
  topStat: keyof DogStats;
}

const STAT_KEYS = Object.keys(STAT_LABELS) as (keyof DogStats)[];

/**
 * Average the 6 stats across all cards of each size band.
 * Returns only sizes with at least one card, in canonical order (Tiny → Giant).
 */
export function buildSizeProfiles(cards: DogCard[]): SizeProfile[] {
  return SIZES.map((size) => {
    const members = cards.filter((c) => c.size === size);
    if (members.length === 0) return null;

    const avg = STAT_KEYS.reduce((acc, key) => {
      const sum = members.reduce((s, c) => s + c.stats[key], 0);
      acc[key] = Math.round(sum / members.length);
      return acc;
    }, {} as DogStats);

    const values = STAT_KEYS.map((k) => avg[k]);
    const avgPower = Math.round(values.reduce((s, v) => s + v, 0) / values.length);
    const topStat = STAT_KEYS.reduce((best, k) => (avg[k] > avg[best] ? k : best), STAT_KEYS[0]);

    return { size, count: members.length, avg, avgPower, topStat };
  }).filter((p): p is SizeProfile => p !== null);
}
