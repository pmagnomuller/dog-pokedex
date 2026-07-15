"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DetailModal } from "@/components/DetailModal";
import { DexTile } from "@/components/DexTile";
import { getAllCards } from "@/lib/storage";
import { dayLabel, distinctDayCount, groupCardsByDay } from "@/lib/timeline";
import type { DogCard } from "@/lib/types";

export default function TimelinePage() {
  const [cards, setCards] = useState<DogCard[] | null>(null);
  const [selected, setSelected] = useState<DogCard | null>(null);

  async function refresh() {
    setCards(await getAllCards());
  }

  useEffect(() => {
    let active = true;
    getAllCards().then((c) => {
      if (active) setCards(c);
    });
    return () => {
      active = false;
    };
  }, []);

  const groups = useMemo(() => groupCardsByDay(cards ?? []), [cards]);
  const days = useMemo(() => distinctDayCount(cards ?? []), [cards]);
  const hasCards = (cards?.length ?? 0) > 0;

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
            Timeline
          </h1>
          <p className="text-sm text-white/50">Your collecting journey</p>
        </div>
      </header>

      {hasCards && (
        <p className="mt-5 rounded-2xl bg-white/8 px-4 py-3 text-sm text-white/70">
          <span className="font-bold text-white">{cards!.length}</span> dog
          {cards!.length === 1 ? "" : "s"} caught across{" "}
          <span className="font-bold text-white">{days}</span> day
          {days === 1 ? "" : "s"}.
        </p>
      )}

      {cards === null ? (
        <div className="mt-20 text-center text-white/40">Loading timeline…</div>
      ) : !hasCards ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <div className="animate-float text-6xl">🗓️</div>
          <h2 className="mt-6 text-lg font-bold text-white">
            No catches yet
          </h2>
          <p className="mt-2 max-w-xs text-sm text-white/55">
            Once you start scanning dogs, your collecting journey will show up
            here, day by day.
          </p>
          <Link
            href="/"
            className="mt-6 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 px-6 py-3 font-extrabold text-white shadow-lg shadow-red-900/40 active:scale-95"
          >
            📸 Scan a dog
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-8">
          {groups.map((group) => (
            <section key={group.key}>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wide text-white/80">
                  {dayLabel(group.timestamp)}
                </h2>
                <span className="text-xs text-white/40">
                  {group.cards.length} caught
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {group.cards.map((c) => (
                  <DexTile key={c.id} card={c} onClick={() => setSelected(c)} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {selected && (
        <DetailModal
          card={selected}
          onClose={() => setSelected(null)}
          onChanged={async () => {
            await refresh();
            const all = await getAllCards();
            setSelected(all.find((c) => c.id === selected.id) ?? null);
          }}
        />
      )}
    </main>
  );
}
