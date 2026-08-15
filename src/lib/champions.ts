import { STAT_LABELS, type DogCard, type DogStats } from "./types";

/** Superlative headline for each stat, e.g. "Fluffiest" for fluffiness. */
export const STAT_SUPERLATIVES: Record<keyof DogStats, string> = {
  cuteness: "Cutest",
  energy: "Most energetic",
  friendliness: "Friendliest",
  stamina: "Toughest",
  fluffiness: "Fluffiest",
  intelligence: "Smartest",
};

export const STAT_EMOJI: Record<keyof DogStats, string> = {
  cuteness: "🥰",
  energy: "⚡",
  friendliness: "🤝",
  stamina: "🏅",
  fluffiness: "☁️",
  intelligence: "🧠",
};

export interface StatChampion {
  stat: keyof DogStats;
  /** Superlative headline (e.g. "Smartest"). */
  label: string;
  /** Plain stat name (e.g. "Intelligence"). */
  statLabel: string;
  emoji: string;
  value: number;
  card: DogCard;
}

const STAT_KEYS = Object.keys(STAT_LABELS) as (keyof DogStats)[];

/**
 * For each stat, find the card with the highest value. Ties are resolved in
 * favour of the earliest-caught card (stable: the first max encountered wins,
 * and cards are iterated in the given order).
 */
export function computeChampions(cards: DogCard[]): StatChampion[] {
  if (cards.length === 0) return [];
  return STAT_KEYS.map((stat) => {
    let best = cards[0];
    for (const c of cards) {
      if (c.stats[stat] > best.stats[stat]) best = c;
    }
    return {
      stat,
      label: STAT_SUPERLATIVES[stat],
      statLabel: STAT_LABELS[stat],
      emoji: STAT_EMOJI[stat],
      value: best.stats[stat],
      card: best,
    };
  });
}
