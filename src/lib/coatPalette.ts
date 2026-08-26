import type { DogCard } from "./types";

/**
 * Coat colors are stored as freeform text (e.g. "golden and feathery",
 * "salt-and-pepper", "tri-color patched"). Rather than treating each unique
 * string as its own bucket, we scan every coat description for known color
 * keywords so cards can contribute to more than one color (a "ginger and
 * cream" pup counts for both). The result is a palette breakdown of the whole
 * collection — the coat-family counterpart to the type/rarity/size/age
 * average profiles.
 */
export interface CoatColorDef {
  key: string;
  label: string;
  /** CSS color used for the swatch. */
  swatch: string;
  /** Whether the swatch needs a light border to stay visible on dark UI. */
  outline?: boolean;
  keywords: string[];
}

export const COAT_COLORS: CoatColorDef[] = [
  {
    key: "black",
    label: "Black",
    swatch: "#1f2430",
    outline: true,
    keywords: ["black", "ebony", "jet", "raven", "coal"],
  },
  {
    key: "white",
    label: "White",
    swatch: "#f5f7fb",
    outline: true,
    keywords: ["white", "snow", "ivory"],
  },
  {
    key: "cream",
    label: "Cream",
    swatch: "#f2e2c4",
    outline: true,
    keywords: ["cream", "apricot", "champagne"],
  },
  {
    key: "golden",
    label: "Golden",
    swatch: "#e0a92e",
    keywords: ["golden", "gold", "blonde", "blond", "yellow", "wheaten"],
  },
  {
    key: "tan",
    label: "Tan / Fawn",
    swatch: "#cf9b5f",
    keywords: ["tan", "fawn", "sandy", "sand", "caramel", "buff"],
  },
  {
    key: "red",
    label: "Red / Ginger",
    swatch: "#c05329",
    keywords: ["red", "ginger", "rust", "copper", "orange"],
  },
  {
    key: "brown",
    label: "Brown",
    swatch: "#7a4a26",
    keywords: ["brown", "chocolate", "liver", "mahogany", "chestnut", "cocoa"],
  },
  {
    key: "grey",
    label: "Grey / Silver",
    swatch: "#9aa4b2",
    keywords: ["grey", "gray", "silver", "slate", "blue", "steel", "pepper"],
  },
  {
    key: "brindle",
    label: "Brindle",
    swatch: "#6b4a2b",
    keywords: ["brindle", "brindled"],
  },
  {
    key: "merle",
    label: "Merle / Speckled",
    swatch: "#8a83a6",
    keywords: ["merle", "dapple", "speckle", "speckled", "ticked"],
  },
  {
    key: "spotted",
    label: "Spotted / Patched",
    swatch: "#b98a5e",
    keywords: ["spot", "spotted", "patch", "patched", "piebald", "dotted"],
  },
  {
    key: "tricolor",
    label: "Tri-color",
    swatch: "#8a5a3c",
    keywords: ["tri-color", "tricolor", "tri color", "tri-colour", "tricolour"],
  },
  {
    key: "sable",
    label: "Sable",
    swatch: "#5a4632",
    keywords: ["sable"],
  },
];

export interface CoatColorSlice {
  key: string;
  label: string;
  swatch: string;
  outline: boolean;
  /** Number of cards whose coat mentions this color. */
  count: number;
  /** count as a percentage of all cards (0-100, rounded). */
  pct: number;
}

export interface CoatPalette {
  /** Total cards considered (all cards in the collection). */
  total: number;
  /** Color slices with count > 0, sorted by count desc then canonical order. */
  slices: CoatColorSlice[];
  /** Cards whose coat matched no known color keyword. */
  other: number;
}

function matchesColor(coat: string, def: CoatColorDef): boolean {
  return def.keywords.some((kw) => coat.includes(kw));
}

export function buildCoatPalette(cards: DogCard[]): CoatPalette {
  const total = cards.length;
  const counts = new Map<string, number>();
  let other = 0;

  for (const card of cards) {
    const coat = (card.coat ?? "").toLowerCase();
    let matched = false;
    for (const def of COAT_COLORS) {
      if (matchesColor(coat, def)) {
        counts.set(def.key, (counts.get(def.key) ?? 0) + 1);
        matched = true;
      }
    }
    if (!matched) other += 1;
  }

  const canonicalOrder = new Map(COAT_COLORS.map((def, i) => [def.key, i]));

  const slices: CoatColorSlice[] = COAT_COLORS.flatMap((def) => {
    const count = counts.get(def.key) ?? 0;
    if (count === 0) return [];
    return [
      {
        key: def.key,
        label: def.label,
        swatch: def.swatch,
        outline: def.outline ?? false,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      },
    ];
  }).sort(
    (a, b) =>
      b.count - a.count ||
      (canonicalOrder.get(a.key) ?? 0) - (canonicalOrder.get(b.key) ?? 0),
  );

  return { total, slices, other };
}
