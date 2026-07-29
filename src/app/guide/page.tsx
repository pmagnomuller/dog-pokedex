"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  countByRarity,
  countByType,
  RARITY_DESCRIPTIONS,
  TYPE_DESCRIPTIONS,
} from "@/lib/guide";
import { getAllCards } from "@/lib/storage";
import { RARITY_META, TYPE_META } from "@/lib/theme";
import { DOG_TYPES, RARITIES, type DogCard } from "@/lib/types";

export default function GuidePage() {
  const [cards, setCards] = useState<DogCard[] | null>(null);

  useEffect(() => {
    let active = true;
    getAllCards().then((c) => {
      if (active) setCards(c);
    });
    return () => {
      active = false;
    };
  }, []);

  const typeCounts = useMemo(() => countByType(cards ?? []), [cards]);
  const rarityCounts = useMemo(() => countByRarity(cards ?? []), [cards]);
  const hasCards = (cards?.length ?? 0) > 0;

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-32 pt-6">
      <header className="flex items-center gap-3">
        <Link
          href="/"
          aria-label="Back to your dex"
          className="rounded-full bg-white/10 px-3 py-2 text-sm font-semibold text-white/85 active:scale-95"
        >
          ←
        </Link>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Field Guide
          </h1>
          <p className="text-sm text-white/50">
            What the types and rarities mean 📖
          </p>
        </div>
      </header>

      <section className="mt-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold text-white">Rarity tiers</h2>
          <span className="text-xs uppercase tracking-wide text-white/40">
            {RARITIES.length} tiers
          </span>
        </div>
        <div className="mt-3 space-y-2">
          {RARITIES.map((rarity) => {
            const meta = RARITY_META[rarity];
            const owned = rarityCounts[rarity];
            return (
              <div
                key={rarity}
                className="flex items-center gap-3 rounded-2xl bg-white/8 p-3"
                style={{ boxShadow: `inset 3px 0 0 0 ${meta.color}` }}
              >
                <span
                  className="h-8 w-8 shrink-0 rounded-full"
                  style={{
                    backgroundColor: meta.color,
                    boxShadow: `0 0 12px ${meta.glow}`,
                  }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{meta.label}</span>
                    {hasCards && (
                      <span className="text-xs font-semibold text-white/45">
                        {owned} owned
                      </span>
                    )}
                  </div>
                  <p className="truncate text-sm text-white/55">
                    {RARITY_DESCRIPTIONS[rarity]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold text-white">Dog types</h2>
          <span className="text-xs uppercase tracking-wide text-white/40">
            {DOG_TYPES.length} types
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {DOG_TYPES.map((type) => {
            const meta = TYPE_META[type];
            const owned = typeCounts[type];
            return (
              <div
                key={type}
                className="flex items-center gap-3 rounded-2xl bg-white/8 p-3"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl ring-2 ${meta.bg} ${meta.ring}`}
                >
                  {meta.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{type}</span>
                    {hasCards && (
                      <span className="text-xs font-semibold text-white/45">
                        {owned}
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-snug text-white/55">
                    {TYPE_DESCRIPTIONS[type]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
