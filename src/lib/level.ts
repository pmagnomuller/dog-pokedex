import { RARITY_META } from "./theme";
import type { DogCard } from "./types";

export interface CollectorLevel {
  /** Total experience earned across the whole collection. */
  xp: number;
  /** 1-based level index (1 = first tier). */
  level: number;
  /** Human-friendly rank title for the current level. */
  title: string;
  /** Emoji badge for the current level. */
  emoji: string;
  /** XP accumulated within the current level band. */
  intoLevel: number;
  /** Total XP span of the current level band (Infinity handled as 0 at max). */
  span: number;
  /** XP still required to reach the next level (0 when maxed). */
  toNext: number;
  /** Progress through the current level, 0..1 (1 when maxed). */
  progress: number;
  /** Title of the next level, or null when already at the top. */
  nextTitle: string | null;
  /** Whether the collector has reached the highest tier. */
  isMax: boolean;
}

interface Tier {
  title: string;
  emoji: string;
  /** Cumulative XP required to enter this tier. */
  min: number;
}

/** Rank ladder. Each tier unlocks at a cumulative XP threshold. */
export const LEVEL_TIERS: readonly Tier[] = [
  { title: "Stray Spotter", emoji: "🐾", min: 0 },
  { title: "Puppy Scout", emoji: "🐕", min: 40 },
  { title: "Leash Ranger", emoji: "🦮", min: 120 },
  { title: "Breed Hunter", emoji: "🔎", min: 260 },
  { title: "Kennel Keeper", emoji: "🏠", min: 480 },
  { title: "Doggo Master", emoji: "🏆", min: 800 },
  { title: "Legendary Whisperer", emoji: "👑", min: 1200 },
] as const;

/**
 * Experience from a single card: a flat catch reward, plus a bonus scaled by
 * the card's rarity so rarer finds meaningfully accelerate progress.
 */
export function cardXp(card: DogCard): number {
  const rarityOrder = RARITY_META[card.rarity]?.order ?? 0;
  return 10 + rarityOrder * 4;
}

/**
 * Compute the collector level from the full set of cards. Pure and
 * deterministic so it can be unit-tested and reused anywhere.
 */
export function computeCollectorLevel(cards: DogCard[]): CollectorLevel {
  const catchXp = cards.reduce((sum, c) => sum + cardXp(c), 0);
  const uniqueBreeds = new Set(cards.map((c) => c.species)).size;
  const diversityXp = uniqueBreeds * 12;
  const xp = catchXp + diversityXp;

  let idx = 0;
  for (let i = 0; i < LEVEL_TIERS.length; i++) {
    if (xp >= LEVEL_TIERS[i].min) idx = i;
  }

  const current = LEVEL_TIERS[idx];
  const next = LEVEL_TIERS[idx + 1] ?? null;
  const isMax = next === null;

  if (isMax) {
    return {
      xp,
      level: idx + 1,
      title: current.title,
      emoji: current.emoji,
      intoLevel: xp - current.min,
      span: 0,
      toNext: 0,
      progress: 1,
      nextTitle: null,
      isMax: true,
    };
  }

  const span = next.min - current.min;
  const intoLevel = xp - current.min;
  return {
    xp,
    level: idx + 1,
    title: current.title,
    emoji: current.emoji,
    intoLevel,
    span,
    toNext: next.min - xp,
    progress: Math.min(1, Math.max(0, intoLevel / span)),
    nextTitle: next.title,
    isMax: false,
  };
}
