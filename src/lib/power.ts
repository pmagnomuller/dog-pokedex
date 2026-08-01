import type { DogStats } from "./types";

/**
 * A single headline "power" number derived from a dog's six stats.
 * Averaged and rounded onto the same 0-100 scale the individual stats use,
 * so it reads intuitively next to the stat bars.
 */
export function computePower(stats: DogStats): number {
  const values = Object.values(stats);
  if (values.length === 0) return 0;
  const total = values.reduce((sum, v) => sum + v, 0);
  return Math.round(total / values.length);
}

export interface PowerTier {
  grade: string;
  label: string;
  color: string;
}

const TIERS: { min: number; tier: PowerTier }[] = [
  { min: 90, tier: { grade: "S", label: "Elite", color: "#f472b6" } },
  { min: 80, tier: { grade: "A", label: "Excellent", color: "#fbbf24" } },
  { min: 70, tier: { grade: "B", label: "Strong", color: "#a78bfa" } },
  { min: 60, tier: { grade: "C", label: "Solid", color: "#38bdf8" } },
  { min: 0, tier: { grade: "D", label: "Scrappy", color: "#34d399" } },
];

/** Map a 0-100 power score to a letter grade, descriptor and accent color. */
export function powerTier(power: number): PowerTier {
  for (const { min, tier } of TIERS) {
    if (power >= min) return tier;
  }
  return TIERS[TIERS.length - 1].tier;
}
