import { DOG_TYPES, RARITIES, type DogCard } from "./types";

export type AchievementTier = "bronze" | "silver" | "gold" | "legendary";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  tier: AchievementTier;
  /** How far along the player is toward this badge. */
  current: number;
  /** The value of `current` that unlocks the badge. */
  target: number;
  unlocked: boolean;
}

export const TIER_META: Record<AchievementTier, { color: string; label: string }> = {
  bronze: { color: "#d08b52", label: "Bronze" },
  silver: { color: "#cbd5e1", label: "Silver" },
  gold: { color: "#fbbf24", label: "Gold" },
  legendary: { color: "#f472b6", label: "Legendary" },
};

interface Definition {
  id: string;
  title: string;
  description: string;
  emoji: string;
  tier: AchievementTier;
  target: number;
  measure: (m: Metrics) => number;
}

interface Metrics {
  total: number;
  breeds: number;
  types: number;
  rarities: number;
  legendaryPlus: number;
  mythic: number;
  peakCuteness: number;
  maxedStats: number;
  nicknamed: number;
  noted: number;
  activeDays: number;
}

function computeMetrics(cards: DogCard[]): Metrics {
  const species = new Set<string>();
  const types = new Set<string>();
  const rarities = new Set<string>();
  const days = new Set<string>();
  let legendaryPlus = 0;
  let mythic = 0;
  let peakCuteness = 0;
  let maxedStats = 0;
  let nicknamed = 0;
  let noted = 0;

  for (const c of cards) {
    species.add(c.species);
    c.types.forEach((t) => types.add(t));
    rarities.add(c.rarity);
    days.add(new Date(c.createdAt).toDateString());
    if (c.rarity === "Legendary" || c.rarity === "Mythic") legendaryPlus++;
    if (c.rarity === "Mythic") mythic++;
    if (c.stats.cuteness > peakCuteness) peakCuteness = c.stats.cuteness;
    if (Object.values(c.stats).some((v) => v >= 95)) maxedStats++;
    if (c.nickname.trim()) nicknamed++;
    if (c.notes.trim()) noted++;
  }

  return {
    total: cards.length,
    breeds: species.size,
    types: types.size,
    rarities: rarities.size,
    legendaryPlus,
    mythic,
    peakCuteness,
    maxedStats,
    nicknamed,
    noted,
    activeDays: days.size,
  };
}

const DEFINITIONS: Definition[] = [
  {
    id: "first-friend",
    title: "First Friend",
    description: "Add your very first dog to the dex.",
    emoji: "🐶",
    tier: "bronze",
    target: 1,
    measure: (m) => m.total,
  },
  {
    id: "pack-leader",
    title: "Pack Leader",
    description: "Collect 10 dogs.",
    emoji: "🐾",
    tier: "silver",
    target: 10,
    measure: (m) => m.total,
  },
  {
    id: "dog-whisperer",
    title: "Dog Whisperer",
    description: "Collect 25 dogs.",
    emoji: "🦴",
    tier: "gold",
    target: 25,
    measure: (m) => m.total,
  },
  {
    id: "breed-explorer",
    title: "Breed Explorer",
    description: "Discover 5 different breeds.",
    emoji: "🔎",
    tier: "bronze",
    target: 5,
    measure: (m) => m.breeds,
  },
  {
    id: "breed-master",
    title: "Breed Master",
    description: "Discover 15 different breeds.",
    emoji: "📖",
    tier: "gold",
    target: 15,
    measure: (m) => m.breeds,
  },
  {
    id: "type-sampler",
    title: "Type Sampler",
    description: "Collect dogs spanning 7 types.",
    emoji: "🎨",
    tier: "silver",
    target: 7,
    measure: (m) => m.types,
  },
  {
    id: "type-master",
    title: "Gotta Type 'em All",
    description: `Collect dogs of all ${DOG_TYPES.length} types.`,
    emoji: "🌈",
    tier: "legendary",
    target: DOG_TYPES.length,
    measure: (m) => m.types,
  },
  {
    id: "rainbow-dex",
    title: "Rainbow Dex",
    description: "Own at least one dog of every rarity tier.",
    emoji: "💎",
    tier: "legendary",
    target: RARITIES.length,
    measure: (m) => m.rarities,
  },
  {
    id: "legendary-hunter",
    title: "Legendary Hunter",
    description: "Catch a Legendary or rarer dog.",
    emoji: "👑",
    tier: "gold",
    target: 1,
    measure: (m) => m.legendaryPlus,
  },
  {
    id: "mythic-beast",
    title: "Mythic Beast",
    description: "Catch a Mythic dog.",
    emoji: "🔮",
    tier: "legendary",
    target: 1,
    measure: (m) => m.mythic,
  },
  {
    id: "cuteness-overload",
    title: "Cuteness Overload",
    description: "Own a dog with 90+ Cuteness.",
    emoji: "🥰",
    tier: "silver",
    target: 90,
    measure: (m) => m.peakCuteness,
  },
  {
    id: "peak-performer",
    title: "Peak Performer",
    description: "Own 3 dogs with a maxed-out stat (95+).",
    emoji: "🏆",
    tier: "gold",
    target: 3,
    measure: (m) => m.maxedStats,
  },
  {
    id: "namer",
    title: "Best Friends",
    description: "Give 5 dogs a nickname.",
    emoji: "🏷️",
    tier: "bronze",
    target: 5,
    measure: (m) => m.nicknamed,
  },
  {
    id: "storyteller",
    title: "Storyteller",
    description: "Write notes for 3 dogs.",
    emoji: "📝",
    tier: "silver",
    target: 3,
    measure: (m) => m.noted,
  },
  {
    id: "regular",
    title: "Daily Walker",
    description: "Add dogs on 5 different days.",
    emoji: "📅",
    tier: "gold",
    target: 5,
    measure: (m) => m.activeDays,
  },
];

export function computeAchievements(cards: DogCard[]): Achievement[] {
  const metrics = computeMetrics(cards);
  return DEFINITIONS.map((d) => {
    const current = Math.min(d.measure(metrics), d.target);
    return {
      id: d.id,
      title: d.title,
      description: d.description,
      emoji: d.emoji,
      tier: d.tier,
      current,
      target: d.target,
      unlocked: current >= d.target,
    };
  });
}
