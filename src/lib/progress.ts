import { RARITIES, type DogCard, type Rarity } from "./types";

export type RaritySlice = {
  rarity: Rarity;
  count: number;
  pct: number;
};

/**
 * Breakdown of a collection by rarity. Only rarities that have at least one
 * card are returned, ordered from rarest to most common so the most exciting
 * catches lead the bar. `pct` is the share of the whole collection (0-100).
 */
export function computeRarityBreakdown(cards: DogCard[]): RaritySlice[] {
  const total = cards.length;
  if (total === 0) return [];
  const counts = new Map<Rarity, number>();
  for (const c of cards) {
    counts.set(c.rarity, (counts.get(c.rarity) ?? 0) + 1);
  }
  return RARITIES.filter((r) => (counts.get(r) ?? 0) > 0)
    .map((rarity) => {
      const count = counts.get(rarity) ?? 0;
      return { rarity, count, pct: (count / total) * 100 };
    })
    .sort((a, b) => b.count - a.count);
}

/** Number of distinct rarities represented in the collection (0..RARITIES.length). */
export function raritiesCollected(cards: DogCard[]): number {
  return new Set(cards.map((c) => c.rarity)).size;
}
