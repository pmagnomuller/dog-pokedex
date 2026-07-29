import {
  DOG_TYPES,
  RARITIES,
  type DogCard,
  type DogType,
  type Rarity,
} from "./types";

/** Short, kid-friendly blurbs explaining what each dog type represents. */
export const TYPE_DESCRIPTIONS: Record<DogType, string> = {
  Fluff: "Extra-soft cuddle machines built for snuggles.",
  Guard: "Watchful protectors that keep the pack safe.",
  Speed: "Blink-and-you-miss-them sprinters and zoomers.",
  Toy: "Pocket-sized companions with big personalities.",
  Work: "Hard-working helpers bred for a job well done.",
  Scent: "Nose-first trackers that follow every trail.",
  Water: "Web-pawed swimmers who never skip a splash.",
  Herd: "Clever organisers that round up the whole group.",
  Sport: "Playful athletes always ready for a game of fetch.",
  Brave: "Fearless hearts that charge in without hesitation.",
  Gentle: "Calm, easygoing souls with endless patience.",
  Goof: "Silly clowns living for the next goofy moment.",
  Ancient: "Age-old lineages with a storied history.",
  Mythic: "Rare, legend-tier dogs that feel almost magical.",
};

/** One-line description of what each rarity tier means for collectors. */
export const RARITY_DESCRIPTIONS: Record<Rarity, string> = {
  Common: "Everyday good boys and girls you'll meet often.",
  Uncommon: "A little more special — worth a second look.",
  Rare: "A pleasant surprise on your daily walk.",
  Epic: "A standout catch that turns heads.",
  Legendary: "A prized addition few collectors ever spot.",
  Mythic: "The rarest of the rare — a true crown jewel.",
};

/** Count how many collected cards carry each dog type. */
export function countByType(cards: DogCard[]): Record<DogType, number> {
  const out = Object.fromEntries(DOG_TYPES.map((t) => [t, 0])) as Record<
    DogType,
    number
  >;
  for (const card of cards) {
    for (const type of card.types) {
      if (type in out) out[type] += 1;
    }
  }
  return out;
}

/** Count how many collected cards fall into each rarity tier. */
export function countByRarity(cards: DogCard[]): Record<Rarity, number> {
  const out = Object.fromEntries(RARITIES.map((r) => [r, 0])) as Record<
    Rarity,
    number
  >;
  for (const card of cards) {
    if (card.rarity in out) out[card.rarity] += 1;
  }
  return out;
}
