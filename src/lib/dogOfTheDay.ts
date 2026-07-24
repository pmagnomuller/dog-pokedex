import type { DogCard } from "./types";

/** Local-time day identifier, e.g. "2026-07-24". */
export function dayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Small deterministic string hash (djb2). */
function hashString(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = (h * 33) ^ s.charCodeAt(i);
  }
  return h >>> 0;
}

/**
 * Deterministically pick one "featured" dog for a given day. The same day
 * always yields the same dog (until the collection changes), and the pick is
 * independent of how the incoming list is ordered.
 */
export function pickDogOfTheDay(
  cards: DogCard[],
  date: Date = new Date(),
): DogCard | null {
  if (!cards.length) return null;
  const ordered = [...cards].sort((a, b) => a.dexNumber - b.dexNumber);
  const index = hashString(dayKey(date)) % ordered.length;
  return ordered[index];
}
