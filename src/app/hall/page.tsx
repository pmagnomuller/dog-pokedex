"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getAllCards } from "@/lib/storage";
import { medalFor, rankCards } from "@/lib/leaderboard";
import { dexLabel, RARITY_META, TYPE_META } from "@/lib/theme";
import type { DogCard } from "@/lib/types";

export default function HallOfFame() {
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

  const ranked = useMemo(() => rankCards(cards ?? []), [cards]);
  const hasCards = ranked.length > 0;

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-32 pt-6">
      <header className="flex items-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-white/10 px-3 py-2 text-sm font-semibold text-white/85 active:scale-95"
        >
          ← Back
        </Link>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Hall of Fame 🏆
          </h1>
          <p className="text-sm text-white/50">Your strongest good boys & girls</p>
        </div>
      </header>

      {cards === null ? (
        <div className="mt-20 text-center text-white/40">Loading rankings…</div>
      ) : !hasCards ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <div className="animate-float text-6xl">🏅</div>
          <p className="mt-4 max-w-xs text-sm text-white/55">
            Catch some dogs first — the highest-powered pups climb the leaderboard
            here.
          </p>
        </div>
      ) : (
        <ol className="mt-6 space-y-2.5">
          {ranked.map(({ rank, power, card }) => {
            const rarity = RARITY_META[card.rarity];
            const medal = medalFor(rank);
            const topType = card.types[0];
            return (
              <li
                key={card.id}
                className="flex items-center gap-3 rounded-2xl border bg-[#141a33] p-2.5"
                style={{ borderColor: `${rarity.color}55` }}
              >
                <div className="flex w-8 shrink-0 flex-col items-center">
                  {medal ? (
                    <span className="text-2xl leading-none">{medal}</span>
                  ) : (
                    <span className="text-lg font-black text-white/70">
                      {rank}
                    </span>
                  )}
                </div>

                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                  <Image
                    src={card.imageDataUrl}
                    alt={card.nickname || card.name}
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="56px"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-bold text-white">
                      {card.nickname || card.name}
                    </p>
                    {topType && (
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] ${TYPE_META[topType].bg}`}
                        title={topType}
                      >
                        {TYPE_META[topType].emoji}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[11px] text-white/55">
                    {card.species}
                  </p>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[10px]">
                    <span className="font-mono text-white/40">
                      {dexLabel(card.dexNumber)}
                    </span>
                    <span
                      className="font-extrabold uppercase"
                      style={{ color: rarity.color }}
                    >
                      {card.rarity}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <div className="text-2xl font-black leading-none text-white">
                    {power}
                  </div>
                  <div className="text-[10px] uppercase tracking-wide text-white/40">
                    Power
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </main>
  );
}
