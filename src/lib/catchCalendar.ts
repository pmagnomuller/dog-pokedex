import type { DogCard } from "./types";

/** A single day cell in the catch-activity heatmap. */
export interface CalendarDay {
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  /** Local midnight timestamp (ms). */
  ts: number;
  /** How many dogs were caught on this day. */
  count: number;
  /** Intensity bucket 0–4 (0 = none), scaled against the busiest day. */
  level: number;
  /** False for future days that pad out the current (final) week. */
  inRange: boolean;
}

export interface CalendarMonthLabel {
  /** Index into `weeks` where this month first appears. */
  weekIndex: number;
  label: string;
}

export interface CatchCalendar {
  /** Column-major grid: one entry per week, each a 7-length Sun→Sat array. */
  weeks: CalendarDay[][];
  monthLabels: CalendarMonthLabel[];
  weeksCount: number;
  /** Total catches inside the visible window. */
  total: number;
  /** Busiest single day's count (used to scale levels). */
  maxCount: number;
  /** Distinct days with at least one catch inside the window. */
  daysActive: number;
  busiest: { date: string; count: number } | null;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** Number of week-columns shown (~6 months). */
export const CALENDAR_WEEKS = 26;

function startOfDay(ts: number): Date {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d;
}

function dayKey(d: Date): string {
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

function levelFor(count: number, max: number): number {
  if (count <= 0 || max <= 0) return 0;
  const frac = count / max;
  if (frac > 0.75) return 4;
  if (frac > 0.5) return 3;
  if (frac > 0.25) return 2;
  return 1;
}

/**
 * Build a GitHub-style contribution grid of catches over the last
 * {@link CALENDAR_WEEKS} weeks, aligned Sunday→Saturday. Pure: no DOM, no
 * mutation of inputs. `now` is injectable for testing/determinism.
 */
export function buildCatchCalendar(
  cards: DogCard[],
  now: number = Date.now(),
): CatchCalendar {
  const counts = new Map<string, number>();
  for (const c of cards) {
    const key = dayKey(startOfDay(c.createdAt));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const today = startOfDay(now);
  const endSunday = new Date(today);
  endSunday.setDate(endSunday.getDate() - endSunday.getDay());
  const cursor = new Date(endSunday);
  cursor.setDate(cursor.getDate() - (CALENDAR_WEEKS - 1) * 7);

  const weeks: CalendarDay[][] = [];
  let total = 0;
  let maxCount = 0;
  let daysActive = 0;
  let busiest: { date: string; count: number } | null = null;

  for (let w = 0; w < CALENDAR_WEEKS; w++) {
    const week: CalendarDay[] = [];
    for (let dow = 0; dow < 7; dow++) {
      const key = dayKey(cursor);
      const inRange = cursor.getTime() <= today.getTime();
      const count = inRange ? counts.get(key) ?? 0 : 0;
      if (inRange) {
        total += count;
        if (count > maxCount) maxCount = count;
        if (count > 0) {
          daysActive++;
          if (!busiest || count > busiest.count) busiest = { date: key, count };
        }
      }
      week.push({ date: key, ts: cursor.getTime(), count, level: 0, inRange });
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }

  for (const week of weeks) {
    for (const day of week) {
      day.level = day.inRange ? levelFor(day.count, maxCount) : 0;
    }
  }

  const monthLabels: CalendarMonthLabel[] = [];
  let lastMonth = -1;
  weeks.forEach((week, i) => {
    const month = new Date(week[0].ts).getMonth();
    if (month !== lastMonth) {
      monthLabels.push({ weekIndex: i, label: MONTHS[month] });
      lastMonth = month;
    }
  });

  return {
    weeks,
    monthLabels,
    weeksCount: CALENDAR_WEEKS,
    total,
    maxCount,
    daysActive,
    busiest,
  };
}
