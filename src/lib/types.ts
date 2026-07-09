export const DOG_TYPES = [
  "Fluff",
  "Guard",
  "Speed",
  "Toy",
  "Work",
  "Scent",
  "Water",
  "Herd",
  "Sport",
  "Brave",
  "Gentle",
  "Goof",
  "Ancient",
  "Mythic",
] as const;

export type DogType = (typeof DOG_TYPES)[number];

export const RARITIES = [
  "Common",
  "Uncommon",
  "Rare",
  "Epic",
  "Legendary",
  "Mythic",
] as const;

export type Rarity = (typeof RARITIES)[number];

export const SIZES = ["Tiny", "Small", "Medium", "Large", "Giant"] as const;
export type Size = (typeof SIZES)[number];

export const AGE_STAGES = ["Puppy", "Young", "Adult", "Senior"] as const;
export type AgeStage = (typeof AGE_STAGES)[number];

export interface DogStats {
  cuteness: number;
  energy: number;
  friendliness: number;
  stamina: number;
  fluffiness: number;
  intelligence: number;
}

/** The part the AI (or demo generator) fills in from the photo. */
export interface DogIdentity {
  isDog: boolean;
  name: string;
  species: string;
  breedConfidence: number;
  alsoMightBe: string[];
  types: DogType[];
  rarity: Rarity;
  stats: DogStats;
  flavorText: string;
  characteristics: string[];
  size: Size;
  coat: string;
  estimatedAgeStage: AgeStage;
  /** Whether a real model produced this, vs. the offline demo generator. */
  source?: "ai" | "demo";
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

/** A fully collected card persisted on-device. */
export interface DogCard extends DogIdentity {
  id: string;
  dexNumber: number;
  createdAt: number;
  imageDataUrl: string;
  /** Perceptual (average) hash of the photo — groundwork for same-dog matching. */
  signature: string;
  location: GeoPoint | null;
  nickname: string;
  notes: string;
  /** Marked as a favorite by the collector. */
  favorite?: boolean;
}

export const STAT_LABELS: Record<keyof DogStats, string> = {
  cuteness: "Cuteness",
  energy: "Energy",
  friendliness: "Friendliness",
  stamina: "Stamina",
  fluffiness: "Fluffiness",
  intelligence: "Intelligence",
};
