import { RARITY_META } from "./theme";
import type { DogCard, DogStats } from "./types";

const STAT_KEYS: (keyof DogStats)[] = [
  "cuteness",
  "energy",
  "friendliness",
  "stamina",
  "fluffiness",
  "intelligence",
];

/** Overall power = rounded average of the six stats (0-100 scale). */
export function overallPower(card: DogCard): number {
  const total = STAT_KEYS.reduce((sum, k) => sum + (card.stats[k] ?? 0), 0);
  return Math.round(total / STAT_KEYS.length);
}

export interface RankedCard {
  rank: number;
  power: number;
  card: DogCard;
}

/**
 * Rank cards by overall power (desc). Ties broken by rarity (rarer first),
 * then by earliest catch (older first). Positions are sequential.
 */
export function rankCards(cards: DogCard[], limit?: number): RankedCard[] {
  const sorted = [...cards].sort((a, b) => {
    const pa = overallPower(a);
    const pb = overallPower(b);
    if (pb !== pa) return pb - pa;
    const ra = RARITY_META[a.rarity].order;
    const rb = RARITY_META[b.rarity].order;
    if (rb !== ra) return rb - ra;
    return a.createdAt - b.createdAt;
  });
  const ranked = sorted.map((card, i) => ({
    rank: i + 1,
    power: overallPower(card),
    card,
  }));
  return typeof limit === "number" ? ranked.slice(0, limit) : ranked;
}

/** Medal emoji for the podium (top 3), empty string otherwise. */
export function medalFor(rank: number): string {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return "";
}
