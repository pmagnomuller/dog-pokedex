import type { DogStats } from "./types";

/** Overall power = rounded average of the six core stats (0-100 scale). */
export function computePower(stats: DogStats): number {
  const values = [
    stats.cuteness,
    stats.energy,
    stats.friendliness,
    stats.stamina,
    stats.fluffiness,
    stats.intelligence,
  ];
  const sum = values.reduce((acc, v) => acc + v, 0);
  return Math.round(sum / values.length);
}

export interface PowerTier {
  grade: "S" | "A" | "B" | "C" | "D";
  label: string;
  color: string;
}

/** Map an overall power score to a letter grade tier. */
export function powerTier(power: number): PowerTier {
  if (power >= 90) return { grade: "S", label: "Elite", color: "#f5b301" };
  if (power >= 80) return { grade: "A", label: "Strong", color: "#a855f7" };
  if (power >= 70) return { grade: "B", label: "Solid", color: "#3b82f6" };
  if (power >= 60) return { grade: "C", label: "Fair", color: "#22c55e" };
  return { grade: "D", label: "Rookie", color: "#94a3b8" };
}
