import type { DogType, Rarity } from "./types";

export const TYPE_META: Record<
  DogType,
  { emoji: string; bg: string; ring: string; text: string }
> = {
  Fluff: { emoji: "🧸", bg: "bg-pink-500", ring: "ring-pink-300", text: "text-pink-50" },
  Guard: { emoji: "🛡️", bg: "bg-slate-600", ring: "ring-slate-300", text: "text-slate-50" },
  Speed: { emoji: "⚡", bg: "bg-yellow-500", ring: "ring-yellow-300", text: "text-yellow-950" },
  Toy: { emoji: "🎀", bg: "bg-rose-400", ring: "ring-rose-200", text: "text-rose-950" },
  Work: { emoji: "🔧", bg: "bg-amber-600", ring: "ring-amber-300", text: "text-amber-50" },
  Scent: { emoji: "👃", bg: "bg-purple-600", ring: "ring-purple-300", text: "text-purple-50" },
  Water: { emoji: "💧", bg: "bg-sky-500", ring: "ring-sky-300", text: "text-sky-50" },
  Herd: { emoji: "🐑", bg: "bg-emerald-600", ring: "ring-emerald-300", text: "text-emerald-50" },
  Sport: { emoji: "🎾", bg: "bg-orange-500", ring: "ring-orange-300", text: "text-orange-50" },
  Brave: { emoji: "🔥", bg: "bg-red-600", ring: "ring-red-300", text: "text-red-50" },
  Gentle: { emoji: "🌿", bg: "bg-teal-500", ring: "ring-teal-300", text: "text-teal-50" },
  Goof: { emoji: "🤪", bg: "bg-lime-500", ring: "ring-lime-300", text: "text-lime-950" },
  Ancient: { emoji: "🏛️", bg: "bg-stone-600", ring: "ring-stone-300", text: "text-stone-50" },
  Mythic: { emoji: "✨", bg: "bg-fuchsia-600", ring: "ring-fuchsia-300", text: "text-fuchsia-50" },
};

export const RARITY_META: Record<
  Rarity,
  { color: string; glow: string; label: string; order: number }
> = {
  Common: { color: "#9ca3af", glow: "rgba(156,163,175,0.5)", label: "Common", order: 0 },
  Uncommon: { color: "#34d399", glow: "rgba(52,211,153,0.55)", label: "Uncommon", order: 1 },
  Rare: { color: "#38bdf8", glow: "rgba(56,189,248,0.6)", label: "Rare", order: 2 },
  Epic: { color: "#a78bfa", glow: "rgba(167,139,250,0.65)", label: "Epic", order: 3 },
  Legendary: { color: "#fbbf24", glow: "rgba(251,191,36,0.7)", label: "Legendary", order: 4 },
  Mythic: { color: "#f472b6", glow: "rgba(244,114,182,0.75)", label: "Mythic", order: 5 },
};

export function dexLabel(n: number): string {
  return "#" + String(n).padStart(3, "0");
}
