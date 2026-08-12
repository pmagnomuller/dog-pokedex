import { DOG_TYPES, RARITIES, type DogCard, type DogType, type Rarity } from "./types";

export interface TypeChecklistEntry {
  type: DogType;
  count: number;
  caught: boolean;
}

export interface RarityChecklistEntry {
  rarity: Rarity;
  count: number;
  caught: boolean;
}

/** Per-type coverage across the full DOG_TYPES list (a card can have several types). */
export function computeTypeChecklist(cards: DogCard[]): TypeChecklistEntry[] {
  const counts = new Map<DogType, number>();
  for (const card of cards) {
    for (const t of card.types) {
      counts.set(t, (counts.get(t) ?? 0) + 1);
    }
  }
  return DOG_TYPES.map((type) => {
    const count = counts.get(type) ?? 0;
    return { type, count, caught: count > 0 };
  });
}

/** Per-rarity coverage across the full RARITIES list. */
export function computeRarityChecklist(cards: DogCard[]): RarityChecklistEntry[] {
  const counts = new Map<Rarity, number>();
  for (const card of cards) {
    counts.set(card.rarity, (counts.get(card.rarity) ?? 0) + 1);
  }
  return RARITIES.map((rarity) => {
    const count = counts.get(rarity) ?? 0;
    return { rarity, count, caught: count > 0 };
  });
}

export function caughtCount<T extends { caught: boolean }>(entries: T[]): number {
  return entries.filter((e) => e.caught).length;
}
