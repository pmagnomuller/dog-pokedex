import { RARITY_META } from "./theme";
import type { DogCard } from "./types";

export type SortKey = "newest" | "oldest" | "rarity" | "name" | "dex";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "rarity", label: "Rarity" },
  { value: "name", label: "Name A–Z" },
  { value: "dex", label: "Dex number" },
];

export function isSortKey(value: unknown): value is SortKey {
  return (
    typeof value === "string" && SORT_OPTIONS.some((o) => o.value === value)
  );
}

/** Returns a new array of cards ordered by the chosen key (pure). */
export function sortCards(cards: DogCard[], sort: SortKey): DogCard[] {
  const out = [...cards];
  switch (sort) {
    case "newest":
      out.sort((a, b) => b.createdAt - a.createdAt);
      break;
    case "oldest":
      out.sort((a, b) => a.createdAt - b.createdAt);
      break;
    case "rarity":
      out.sort(
        (a, b) =>
          RARITY_META[b.rarity].order - RARITY_META[a.rarity].order ||
          b.createdAt - a.createdAt,
      );
      break;
    case "name":
      out.sort(
        (a, b) => a.name.localeCompare(b.name) || b.createdAt - a.createdAt,
      );
      break;
    case "dex":
      out.sort((a, b) => a.dexNumber - b.dexNumber);
      break;
  }
  return out;
}
