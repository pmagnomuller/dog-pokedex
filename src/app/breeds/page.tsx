"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { DetailModal } from "@/components/DetailModal";
import { DexTile } from "@/components/DexTile";
import { getAllCards } from "@/lib/storage";
import { groupCardsByBreed, repeatBreedCount } from "@/lib/breeds";
import { RARITY_META, TYPE_META } from "@/lib/theme";
import type { DogCard } from "@/lib/types";

export default function BreedsPage() {
  const [cards, setCards] = useState<DogCard[] | null>(null);
  const [selected, setSelected] = useState<DogCard | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getAllCards().then((c) => {
      if (active) setCards(c);
    });
    return () => {
      active = false;
    };
  }, []);

  const groups = useMemo(() => groupCardsByBreed(cards ?? []), [cards]);
  const repeats = useMemo(() => repeatBreedCount(groups), [groups]);

  async function refreshSelection() {
    const all = await getAllCards();
    setCards(all);
    setSelected((prev) => (prev ? all.find((c) => c.id === prev.id) ?? null : null));
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-24 pt-6">
      <header className="flex items-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white/80 active:scale-95"
        >
          ‹ Back
        </Link>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Breeds
          </h1>
          <p className="text-sm text-white/50">Your pack, sorted by breed 🐕</p>
        </div>
      </header>

      {cards === null ? (
        <div className="mt-20 text-center text-white/40">Loading breeds…</div>
      ) : groups.length === 0 ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <div className="text-6xl">🔎</div>
          <h2 className="mt-5 text-lg font-bold text-white">No breeds yet</h2>
          <p className="mt-2 max-w-xs text-sm text-white/55">
            Scan some dogs and they&apos;ll be grouped here by breed.
          </p>
          <Link
            href="/"
            className="mt-6 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 px-6 py-3 font-extrabold text-white active:scale-95"
          >
            Back to dex
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-5 text-sm text-white/55">
            <span className="font-bold text-white">{groups.length}</span>{" "}
            {groups.length === 1 ? "breed" : "breeds"} collected
            {repeats > 0 && (
              <>
                {" · "}
                <span className="font-bold text-white">{repeats}</span> with
                repeats
              </>
            )}
          </p>

          <ul className="mt-4 space-y-3">
            {groups.map((g) => {
              const rarity = RARITY_META[g.bestRarity];
              const isOpen = open === g.species;
              return (
                <li
                  key={g.species}
                  className="overflow-hidden rounded-2xl border bg-[#141a33]"
                  style={{ borderColor: `${rarity.color}55` }}
                >
                  <button
                    onClick={() => setOpen(isOpen ? null : g.species)}
                    className="flex w-full items-center gap-3 p-3 text-left active:scale-[0.99]"
                  >
                    <div
                      className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border"
                      style={{ borderColor: `${rarity.color}88` }}
                    >
                      <Image
                        src={g.cover}
                        alt={g.species}
                        fill
                        unoptimized
                        className="object-cover"
                        sizes="56px"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-white">
                        {g.species}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span
                          className="rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase"
                          style={{
                            color: rarity.color,
                            backgroundColor: "rgba(0,0,0,0.4)",
                          }}
                        >
                          {g.bestRarity}
                        </span>
                        <span className="flex gap-0.5">
                          {g.types.slice(0, 4).map((t) => (
                            <span
                              key={t}
                              className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] ${TYPE_META[t].bg}`}
                              title={t}
                            >
                              {TYPE_META[t].emoji}
                            </span>
                          ))}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full bg-white/10 px-2.5 py-1 text-sm font-bold text-white">
                        ×{g.count}
                      </span>
                      <span
                        className={`text-white/40 transition-transform ${
                          isOpen ? "rotate-90" : ""
                        }`}
                      >
                        ›
                      </span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="grid grid-cols-3 gap-2 p-3 pt-0 sm:grid-cols-4">
                      {g.cards.map((c) => (
                        <DexTile
                          key={c.id}
                          card={c}
                          onClick={() => setSelected(c)}
                        />
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {selected && (
        <DetailModal
          card={selected}
          onClose={() => setSelected(null)}
          onChanged={refreshSelection}
        />
      )}
    </main>
  );
}
