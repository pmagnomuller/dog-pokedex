import { RARITY_META } from "./theme";
import type { DogCard, DogType, Rarity } from "./types";

export interface BreedGroup {
  /** The breed / species name (grouping key). */
  species: string;
  /** Cards of this breed, newest first (input order preserved). */
  cards: DogCard[];
  count: number;
  /** Highest rarity caught for this breed. */
  bestRarity: Rarity;
  /** Representative image (the best-rarity card, else the first card). */
  cover: string;
  /** Distinct types seen across this breed, in first-seen order. */
  types: DogType[];
}

/**
 * Group cards by their breed/species. Groups are sorted by count (desc),
 * then by best rarity (desc), then alphabetically for stable ordering.
 * Cards within a group preserve the order they arrive in (getAllCards is
 * already newest-first).
 */
export function groupCardsByBreed(cards: DogCard[]): BreedGroup[] {
  const map = new Map<string, DogCard[]>();
  for (const card of cards) {
    const key = card.species.trim() || "Unknown";
    const list = map.get(key);
    if (list) list.push(card);
    else map.set(key, [card]);
  }

  const groups: BreedGroup[] = [];
  for (const [species, list] of map) {
    let best = list[0];
    for (const c of list) {
      if (RARITY_META[c.rarity].order > RARITY_META[best.rarity].order) best = c;
    }
    const types: DogType[] = [];
    for (const c of list) {
      for (const t of c.types) if (!types.includes(t)) types.push(t);
    }
    groups.push({
      species,
      cards: list,
      count: list.length,
      bestRarity: best.rarity,
      cover: best.imageDataUrl,
      types,
    });
  }

  groups.sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    const ra = RARITY_META[a.bestRarity].order;
    const rb = RARITY_META[b.bestRarity].order;
    if (rb !== ra) return rb - ra;
    return a.species.localeCompare(b.species);
  });

  return groups;
}

/** Count of breeds that have more than one catch. */
export function repeatBreedCount(groups: BreedGroup[]): number {
  return groups.filter((g) => g.count > 1).length;
}
