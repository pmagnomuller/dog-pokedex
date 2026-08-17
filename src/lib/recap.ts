import { RARITY_META } from "./theme";
import type { DogCard } from "./types";

export const DAY_MS = 24 * 60 * 60 * 1000;

export interface RecapPeriod {
  key: "week" | "month";
  label: string;
  days: number;
  /** Cards caught inside the window [now - days, now]. */
  count: number;
  /** Breeds (species) whose very first catch happened inside the window. */
  newBreeds: number;
  /** Distinct dog types seen across catches in the window. */
  distinctTypes: number;
  /** Rarest card caught in the window (tie-break: earliest catch). */
  rarest: DogCard | null;
  /** The single day inside the window with the most catches. */
  busiestDay: { label: string; count: number } | null;
  /** Catches in the immediately preceding window of equal length. */
  prevCount: number;
  /** count - prevCount (positive = trending up). */
  delta: number;
}

function localDayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function dayLabel(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function computePeriod(
  cards: DogCard[],
  now: number,
  key: "week" | "month",
  label: string,
  days: number,
): RecapPeriod {
  const windowStart = now - days * DAY_MS;
  const prevStart = windowStart - days * DAY_MS;

  const inWindow = cards.filter(
    (c) => c.createdAt >= windowStart && c.createdAt <= now,
  );
  const prevCount = cards.filter(
    (c) => c.createdAt >= prevStart && c.createdAt < windowStart,
  ).length;

  // Species already collected before the window opened.
  const earlierSpecies = new Set(
    cards.filter((c) => c.createdAt < windowStart).map((c) => c.species),
  );
  const newBreeds = new Set(
    inWindow
      .map((c) => c.species)
      .filter((s) => !earlierSpecies.has(s)),
  ).size;

  const distinctTypes = new Set(inWindow.flatMap((c) => c.types)).size;

  let rarest: DogCard | null = null;
  for (const c of inWindow) {
    if (
      !rarest ||
      RARITY_META[c.rarity].order > RARITY_META[rarest.rarity].order ||
      (RARITY_META[c.rarity].order === RARITY_META[rarest.rarity].order &&
        c.createdAt < rarest.createdAt)
    ) {
      rarest = c;
    }
  }

  const byDay = new Map<string, { label: string; count: number }>();
  for (const c of inWindow) {
    const dk = localDayKey(c.createdAt);
    const entry = byDay.get(dk);
    if (entry) entry.count += 1;
    else byDay.set(dk, { label: dayLabel(c.createdAt), count: 1 });
  }
  let busiestDay: { label: string; count: number } | null = null;
  for (const entry of byDay.values()) {
    if (!busiestDay || entry.count > busiestDay.count) busiestDay = entry;
  }

  return {
    key,
    label,
    days,
    count: inWindow.length,
    newBreeds,
    distinctTypes,
    rarest,
    busiestDay,
    prevCount,
    delta: inWindow.length - prevCount,
  };
}

export interface Recap {
  week: RecapPeriod;
  month: RecapPeriod;
  total: number;
}

/** Build rolling last-7-day and last-30-day recap summaries. Pure given `now`. */
export function buildRecap(cards: DogCard[], now: number): Recap {
  return {
    week: computePeriod(cards, now, "week", "Last 7 days", 7),
    month: computePeriod(cards, now, "month", "Last 30 days", 30),
    total: cards.length,
  };
}
