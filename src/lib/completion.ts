import { DOG_TYPES, RARITIES, type DogCard } from "./types";

export interface CompletionStats {
  /** Distinct dog types represented in the collection. */
  typesCollected: number;
  totalTypes: number;
  /** Distinct rarities represented in the collection. */
  raritiesCollected: number;
  totalRarities: number;
  /** Overall dex completion 0-100, weighting type & rarity coverage equally. */
  percent: number;
}

/**
 * Pure summary of how "complete" a collection is, based on how many of the
 * game's dog types and rarity tiers the trainer has caught at least once.
 */
export function computeCompletion(cards: DogCard[]): CompletionStats {
  const totalTypes = DOG_TYPES.length;
  const totalRarities = RARITIES.length;

  const typeSet = new Set<string>();
  const raritySet = new Set<string>();
  for (const card of cards) {
    for (const t of card.types) typeSet.add(t);
    raritySet.add(card.rarity);
  }

  const typesCollected = typeSet.size;
  const raritiesCollected = raritySet.size;

  const typeFraction = totalTypes ? typesCollected / totalTypes : 0;
  const rarityFraction = totalRarities ? raritiesCollected / totalRarities : 0;
  const percent = Math.round(((typeFraction + rarityFraction) / 2) * 100);

  return {
    typesCollected,
    totalTypes,
    raritiesCollected,
    totalRarities,
    percent,
  };
}
