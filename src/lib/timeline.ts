import type { DogCard } from "./types";

export interface DayGroup {
  /** Local calendar day key, e.g. "2026-07-15". */
  key: string;
  /** Milliseconds at the start of that local day (for label formatting). */
  timestamp: number;
  cards: DogCard[];
}

function dayKey(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/**
 * Group cards into local calendar days, newest day first, and newest card
 * first within each day. Assumes nothing about input ordering.
 */
export function groupCardsByDay(cards: DogCard[]): DayGroup[] {
  const buckets = new Map<string, DogCard[]>();
  for (const card of cards) {
    const key = dayKey(card.createdAt);
    const bucket = buckets.get(key);
    if (bucket) bucket.push(card);
    else buckets.set(key, [card]);
  }

  const groups: DayGroup[] = [];
  for (const [key, group] of buckets) {
    group.sort((a, b) => b.createdAt - a.createdAt);
    groups.push({
      key,
      timestamp: startOfDay(group[0].createdAt),
      cards: group,
    });
  }
  groups.sort((a, b) => b.timestamp - a.timestamp);
  return groups;
}

/**
 * Human-friendly heading for a day: "Today", "Yesterday", or a spelled-out
 * date (omitting the year when it matches the reference date's year).
 */
export function dayLabel(timestamp: number, now: number = Date.now()): string {
  const today = startOfDay(now);
  const oneDay = 86_400_000;
  if (timestamp === today) return "Today";
  if (timestamp === today - oneDay) return "Yesterday";
  const d = new Date(timestamp);
  const sameYear = d.getFullYear() === new Date(now).getFullYear();
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}

/** Number of distinct local days that appear across the cards. */
export function distinctDayCount(cards: DogCard[]): number {
  const days = new Set(cards.map((c) => dayKey(c.createdAt)));
  return days.size;
}
