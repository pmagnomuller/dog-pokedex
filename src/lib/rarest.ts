import { RARITY_META } from "./theme";
import type { DogCard } from "./types";

function overallPower(card: DogCard): number {
  const s = card.stats;
  return (
    s.cuteness +
    s.energy +
    s.friendliness +
    s.stamina +
    s.fluffiness +
    s.intelligence
  );
}

/**
 * Picks the single "crown jewel" of a collection: the highest-rarity card,
 * breaking ties by total stat power, then by the earliest catch (the one you
 * found first keeps the crown). Pure — safe to call during render.
 */
export function pickRarestCard(cards: DogCard[]): DogCard | null {
  if (cards.length === 0) return null;
  return cards.reduce((best, c) => {
    const co = RARITY_META[c.rarity].order;
    const bo = RARITY_META[best.rarity].order;
    if (co !== bo) return co > bo ? c : best;
    const cp = overallPower(c);
    const bp = overallPower(best);
    if (cp !== bp) return cp > bp ? c : best;
    return c.createdAt < best.createdAt ? c : best;
  });
}
