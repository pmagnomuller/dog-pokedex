import type { DogCard } from "./types";

/** Identifies a Doggydex backup file so a future import can validate it. */
export const EXPORT_FORMAT = "doggydex-collection";
export const EXPORT_VERSION = 1;

export interface CollectionExport {
  format: typeof EXPORT_FORMAT;
  version: number;
  exportedAt: number;
  count: number;
  cards: DogCard[];
}

/** Wrap the collection in a self-describing envelope (format/version/metadata). */
export function buildCollectionExport(
  cards: DogCard[],
  now: number = Date.now(),
): CollectionExport {
  return {
    format: EXPORT_FORMAT,
    version: EXPORT_VERSION,
    exportedAt: now,
    count: cards.length,
    cards,
  };
}

/** Pretty-printed JSON string of the whole collection, ready to save to disk. */
export function serializeCollection(
  cards: DogCard[],
  now: number = Date.now(),
): string {
  return JSON.stringify(buildCollectionExport(cards, now), null, 2);
}

/** Date-stamped filename, e.g. `doggydex-2026-08-19.json`. */
export function exportFilename(now: number = Date.now()): string {
  const d = new Date(now);
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  return `doggydex-${stamp}.json`;
}
