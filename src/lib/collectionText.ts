import { dexLabel } from "./theme";
import { DOG_TYPES, RARITIES, type DogCard } from "./types";

/**
 * Build a full, human-readable text summary of the whole collection.
 * Pure (no DOM / browser APIs) so it can be unit-tested and reused.
 */
export function formatCollectionSummary(cards: DogCard[]): string {
  const total = cards.length;
  if (total === 0) {
    return "🐾 My Doggydex is empty — time to go pet some dogs!";
  }

  const breeds = new Set(cards.map((c) => c.species)).size;

  const rarityCounts = RARITIES.map((r) => ({
    rarity: r,
    count: cards.filter((c) => c.rarity === r).length,
  })).filter((x) => x.count > 0);

  const presentTypes = DOG_TYPES.filter((t) =>
    cards.some((c) => c.types.includes(t)),
  );

  const dexList = [...cards]
    .sort((a, b) => a.dexNumber - b.dexNumber)
    .map((c) => {
      const nick = c.nickname?.trim();
      const named = nick ? `${nick} (${c.species})` : c.species;
      return `${dexLabel(c.dexNumber)}  ${named} — ${c.rarity}`;
    })
    .join("\n");

  const lines: string[] = [
    `🐾 My Doggydex — ${total} dog${total === 1 ? "" : "s"} · ${breeds} breed${
      breeds === 1 ? "" : "s"
    }`,
    "",
    "Rarity: " +
      rarityCounts.map((x) => `${x.rarity} ${x.count}`).join(" · "),
  ];

  if (presentTypes.length > 0) {
    lines.push(`Types: ${presentTypes.join(", ")}`);
  }

  lines.push("", dexList, "", "Gotta pet 'em all. 🐾");

  return lines.join("\n");
}
