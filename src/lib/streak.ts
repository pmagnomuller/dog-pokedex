import type { DogCard } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Local calendar-day index (days since epoch in the user's timezone). */
function dayIndex(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return Math.round(d.getTime() / DAY_MS);
}

export interface StreakInfo {
  /** Consecutive-day streak ending today (or yesterday, if nothing caught yet today). */
  current: number;
  /** Longest consecutive-day streak ever recorded. */
  longest: number;
  /** Whether at least one dog was caught on the current calendar day. */
  activeToday: boolean;
}

/**
 * Compute catch streaks from a collection. A "day" is a local calendar day on
 * which at least one dog was caught; the current streak counts backwards from
 * today (a day of grace is allowed — catching yesterday keeps the streak alive
 * until the end of today).
 */
export function computeStreak(
  cards: DogCard[],
  nowMs: number = Date.now(),
): StreakInfo {
  if (cards.length === 0) {
    return { current: 0, longest: 0, activeToday: false };
  }

  const days = Array.from(
    new Set(cards.map((c) => dayIndex(c.createdAt))),
  ).sort((a, b) => a - b);

  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    run = days[i] === days[i - 1] + 1 ? run + 1 : 1;
    if (run > longest) longest = run;
  }

  const today = dayIndex(nowMs);
  const activeToday = days.includes(today);

  let current = 0;
  const lastDay = days[days.length - 1];
  if (lastDay === today || lastDay === today - 1) {
    current = 1;
    for (let i = days.length - 2; i >= 0; i--) {
      if (days[i] === days[i + 1] - 1) current += 1;
      else break;
    }
  }

  return { current, longest, activeToday };
}
