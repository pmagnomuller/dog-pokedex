import {
  AGE_STAGES,
  DOG_TYPES,
  RARITIES,
  SIZES,
  type DogIdentity,
  type DogType,
  type Rarity,
  type Size,
} from "./types";

const NAME_PREFIX = [
  "Sir", "Lady", "Captain", "Professor", "Baron", "Duchess", "Lord",
  "Major", "Madame", "Count", "Chief", "Doctor",
];
const NAME_CORE = [
  "Wigglesworth", "Barkington", "Fluffernutter", "Waggletail", "Snufflepup",
  "Biscuit", "Pawsephone", "Woofgang", "Chompers", "Noodle", "Pickles",
  "Sir-Loin", "Mochi", "Bartholomew", "Zoomies", "Marshmallow", "Cinnabun",
];
const BREEDS: { breed: string; types: DogType[]; size: Size; rarity: Rarity }[] = [
  { breed: "Golden Retriever", types: ["Gentle", "Sport"], size: "Large", rarity: "Common" },
  { breed: "Labrador Retriever", types: ["Water", "Sport"], size: "Large", rarity: "Common" },
  { breed: "German Shepherd", types: ["Guard", "Work"], size: "Large", rarity: "Uncommon" },
  { breed: "Border Collie", types: ["Herd", "Speed"], size: "Medium", rarity: "Uncommon" },
  { breed: "Pomeranian", types: ["Fluff", "Toy"], size: "Tiny", rarity: "Rare" },
  { breed: "Dachshund", types: ["Scent", "Brave"], size: "Small", rarity: "Uncommon" },
  { breed: "Siberian Husky", types: ["Speed", "Water"], size: "Large", rarity: "Rare" },
  { breed: "Corgi", types: ["Herd", "Goof"], size: "Small", rarity: "Rare" },
  { breed: "Shiba Inu", types: ["Ancient", "Brave"], size: "Medium", rarity: "Rare" },
  { breed: "French Bulldog", types: ["Goof", "Toy"], size: "Small", rarity: "Uncommon" },
  { breed: "Poodle", types: ["Fluff", "Gentle"], size: "Medium", rarity: "Uncommon" },
  { breed: "Beagle", types: ["Scent", "Sport"], size: "Small", rarity: "Common" },
  { breed: "Great Dane", types: ["Guard", "Gentle"], size: "Giant", rarity: "Epic" },
  { breed: "Chihuahua", types: ["Brave", "Toy"], size: "Tiny", rarity: "Uncommon" },
  { breed: "Saint Bernard", types: ["Gentle", "Work"], size: "Giant", rarity: "Epic" },
  { breed: "Australian Shepherd", types: ["Herd", "Speed"], size: "Medium", rarity: "Uncommon" },
  { breed: "Samoyed", types: ["Fluff", "Gentle"], size: "Large", rarity: "Epic" },
  { breed: "Mixed-breed Good Boy", types: ["Goof", "Gentle"], size: "Medium", rarity: "Common" },
];
const COATS = [
  "golden and feathery", "jet-black and glossy", "sandy brindle", "snow white",
  "chocolate brown", "salt-and-pepper", "tri-color patched", "silver-grey",
  "ginger and cream", "merle-speckled",
];
const TRAITS = [
  "floppy ears", "expressive eyebrows", "good-boy energy", "permanent smile",
  "majestic tail", "tippy-taps when excited", "world-class zoomies",
  "professional treat detector", "elite napper", "leaf-chasing specialist",
  "suspicious of vacuums", "champion belly-rub negotiator",
];

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic, plausible card derived from the image so the app works with no API key. */
export function generateDemoIdentity(seedSource: string): DogIdentity {
  const rng = mulberry32(hashString(seedSource));
  const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
  const stat = () => 45 + Math.floor(rng() * 55);

  const base = pick(BREEDS);
  const name = `${pick(NAME_PREFIX)} ${pick(NAME_CORE)}`;
  const traits = Array.from(new Set([pick(TRAITS), pick(TRAITS), pick(TRAITS)]));

  return {
    isDog: true,
    name,
    species: base.breed,
    breedConfidence: 0.4 + rng() * 0.45,
    alsoMightBe: [pick(BREEDS).breed, pick(BREEDS).breed].filter(
      (b) => b !== base.breed,
    ),
    types: base.types,
    rarity: base.rarity,
    stats: {
      cuteness: stat(),
      energy: stat(),
      friendliness: stat(),
      stamina: stat(),
      fluffiness: stat(),
      intelligence: stat(),
    },
    flavorText: `A ${base.size.toLowerCase()} ${base.breed.toLowerCase()} spotted in the wild. Known for ${traits[0]} and being an absolute unit of affection. Approaches strangers with cautious optimism and an unshakeable belief that everyone has a treat.`,
    characteristics: traits,
    size: base.size,
    coat: pick(COATS),
    estimatedAgeStage: pick(AGE_STAGES),
    source: "demo",
  };
}

// Keep the enums referenced so tree-shaking never drops the validators.
export const _ENUMS = { DOG_TYPES, RARITIES, SIZES };
