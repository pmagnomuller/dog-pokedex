import { DOG_TYPES, type DogCard, type DogStats, type DogType } from "./types";

const STAT_KEYS: (keyof DogStats)[] = [
  "cuteness",
  "energy",
  "friendliness",
  "stamina",
  "fluffiness",
  "intelligence",
];

export interface TypeProfile {
  type: DogType;
  count: number;
  /** Average value (rounded) for each of the six stats across cards of this type. */
  averages: DogStats;
  /** Mean of the six averages — a single "overall" score for the type. */
  overall: number;
  /** The stat key with the highest average for this type. */
  topStat: keyof DogStats;
}

/**
 * Group cards by the types they carry (a card can belong to several types) and
 * compute the average of each stat per type. Returns only types that appear at
 * least once, sorted by how many cards carry them (desc), then by overall (desc).
 */
export function computeTypeProfiles(cards: DogCard[]): TypeProfile[] {
  const buckets = new Map<DogType, DogCard[]>();
  for (const card of cards) {
    for (const t of card.types) {
      const list = buckets.get(t);
      if (list) list.push(card);
      else buckets.set(t, [card]);
    }
  }

  const profiles: TypeProfile[] = [];
  for (const type of DOG_TYPES) {
    const list = buckets.get(type);
    if (!list || list.length === 0) continue;

    const averages = {} as DogStats;
    let sumOfAverages = 0;
    let topStat: keyof DogStats = STAT_KEYS[0];
    let topValue = -1;
    for (const key of STAT_KEYS) {
      const total = list.reduce((acc, c) => acc + c.stats[key], 0);
      const avg = Math.round(total / list.length);
      averages[key] = avg;
      sumOfAverages += avg;
      if (avg > topValue) {
        topValue = avg;
        topStat = key;
      }
    }

    profiles.push({
      type,
      count: list.length,
      averages,
      overall: Math.round(sumOfAverages / STAT_KEYS.length),
      topStat,
    });
  }

  profiles.sort((a, b) => b.count - a.count || b.overall - a.overall);
  return profiles;
}
