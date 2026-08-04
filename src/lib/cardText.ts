import { dexLabel } from "./theme";
import { STAT_LABELS, type DogCard, type DogStats } from "./types";

/** The longest stat label, used to pad stat rows into a neat column. */
const STAT_LABEL_WIDTH = Math.max(
  ...Object.values(STAT_LABELS).map((l) => l.length),
);

/**
 * Render a card's key info as a plain-text block suitable for copying to the
 * clipboard or pasting into a chat. Pure + deterministic (no Date.now / locale).
 */
export function formatCardStats(card: DogCard): string {
  const displayName = card.nickname?.trim() || card.name;
  const titleLine =
    displayName === card.species
      ? `${displayName} ${dexLabel(card.dexNumber)}`
      : `${displayName} — ${card.species} ${dexLabel(card.dexNumber)}`;

  const metaLine = `${card.rarity} · ${card.size} · ${card.estimatedAgeStage}`;
  const typesLine = card.types.length
    ? `Types: ${card.types.join(", ")}`
    : null;

  const statLines = (Object.keys(STAT_LABELS) as (keyof DogStats)[]).map(
    (key) => {
      const label = STAT_LABELS[key].padEnd(STAT_LABEL_WIDTH, " ");
      return `${label}  ${String(card.stats[key]).padStart(3, " ")}`;
    },
  );

  return [
    titleLine,
    metaLine,
    ...(typesLine ? [typesLine] : []),
    "",
    ...statLines,
    "",
    "Caught in Doggydex 🐾",
  ].join("\n");
}
