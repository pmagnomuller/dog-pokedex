import type { DogCard } from "@/lib/types";

/**
 * Pick a random card from the collection.
 *
 * When `excludeId` is supplied and there is more than one card, the returned
 * card is guaranteed to be different from it — so repeatedly hitting "Surprise
 * me" always lands on a new dog instead of occasionally re-picking the same one.
 * Returns `null` for an empty collection.
 */
export function pickRandomCard(
  cards: readonly DogCard[],
  excludeId?: string,
): DogCard | null {
  if (cards.length === 0) return null;
  if (cards.length === 1) return cards[0];

  const pool =
    excludeId != null ? cards.filter((c) => c.id !== excludeId) : cards;
  const source = pool.length > 0 ? pool : cards;
  const index = Math.floor(Math.random() * source.length);
  return source[index];
}
