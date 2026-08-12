"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getAllCards } from "@/lib/storage";
import {
  caughtCount,
  computeRarityChecklist,
  computeTypeChecklist,
} from "@/lib/checklist";
import { RARITY_META, TYPE_META } from "@/lib/theme";
import type { DogCard } from "@/lib/types";

export default function ChecklistPage() {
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

  const typeChecklist = useMemo(
    () => computeTypeChecklist(cards ?? []),
    [cards],
  );
  const rarityChecklist = useMemo(
    () => computeRarityChecklist(cards ?? []),
    [cards],
  );

  const typesCaught = caughtCount(typeChecklist);
  const raritiesCaught = caughtCount(rarityChecklist);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-20 pt-6">
      <header className="flex items-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold text-white/85 active:scale-95"
        >
          ← Back
        </Link>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Collection Goals
          </h1>
          <p className="text-sm text-white/50">Gotta catch &apos;em all 🎯</p>
        </div>
      </header>

      {cards === null ? (
        <div className="mt-20 text-center text-white/40">Loading…</div>
      ) : (
        <div className="mt-6 space-y-8">
          <section>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-lg font-bold text-white">Types</h2>
              <span className="text-sm font-semibold text-white/55">
                {typesCaught}/{typeChecklist.length} collected
              </span>
            </div>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {typeChecklist.map((entry) => {
                const meta = TYPE_META[entry.type];
                return (
                  <li
                    key={entry.type}
                    className={`flex items-center gap-2 rounded-2xl px-3 py-2.5 transition ${
                      entry.caught
                        ? "bg-white/10"
                        : "bg-white/5 opacity-55 grayscale"
                    }`}
                  >
                    <span className="text-xl leading-none">{meta.emoji}</span>
                    <span className="flex-1 truncate font-semibold text-white">
                      {entry.type}
                    </span>
                    {entry.caught ? (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-300">
                        ×{entry.count}
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-white/40">
                        —
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-lg font-bold text-white">Rarities</h2>
              <span className="text-sm font-semibold text-white/55">
                {raritiesCaught}/{rarityChecklist.length} collected
              </span>
            </div>
            <ul className="space-y-2">
              {rarityChecklist.map((entry) => {
                const meta = RARITY_META[entry.rarity];
                return (
                  <li
                    key={entry.rarity}
                    className={`flex items-center gap-3 rounded-2xl px-4 py-3 transition ${
                      entry.caught ? "bg-white/10" : "bg-white/5 opacity-55"
                    }`}
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{
                        backgroundColor: meta.color,
                        boxShadow: entry.caught ? `0 0 8px ${meta.glow}` : "none",
                      }}
                    />
                    <span className="flex-1 font-semibold text-white">
                      {meta.label}
                    </span>
                    {entry.caught ? (
                      <span className="text-sm font-bold text-white/80">
                        ×{entry.count}
                      </span>
                    ) : (
                      <span className="text-sm font-semibold text-white/40">
                        Not caught yet
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}
    </main>
  );
}
