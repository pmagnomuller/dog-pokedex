"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { getAllCards } from "@/lib/storage";
import { buildRecap, type RecapPeriod } from "@/lib/recap";
import { RARITY_META } from "@/lib/theme";
import type { DogCard } from "@/lib/types";

export default function RecapPage() {
  const [cards, setCards] = useState<DogCard[] | null>(null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getAllCards().then((c) => {
      if (active) {
        setCards(c);
        setNow(Date.now());
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const recap = useMemo(
    () => (cards && now ? buildRecap(cards, now) : null),
    [cards, now],
  );

  const hasCards = (cards?.length ?? 0) > 0;

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-16 pt-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Your recap
          </h1>
          <p className="text-sm text-white/50">How your dex has been growing</p>
        </div>
        <Link
          href="/"
          className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/85 active:scale-95"
        >
          ← Back
        </Link>
      </header>

      {cards === null || !recap ? (
        <div className="mt-20 text-center text-white/40">Loading your recap…</div>
      ) : !hasCards ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <div className="animate-float text-6xl">📅</div>
          <h2 className="mt-6 text-lg font-bold text-white">Nothing to recap yet</h2>
          <p className="mt-2 max-w-xs text-sm text-white/55">
            Once you start catching dogs, this page will show your weekly and
            monthly highlights.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <PeriodCard period={recap.week} />
          <PeriodCard period={recap.month} />
          <p className="pt-1 text-center text-xs text-white/40">
            {recap.total} {recap.total === 1 ? "dog" : "dogs"} in your dex all-time
          </p>
        </div>
      )}
    </main>
  );
}

function Trend({ delta }: { delta: number }) {
  if (delta === 0)
    return <span className="text-xs font-semibold text-white/45">±0 vs prev</span>;
  const up = delta > 0;
  return (
    <span
      className={`text-xs font-semibold ${up ? "text-emerald-300" : "text-rose-300"}`}
    >
      {up ? "▲" : "▼"} {Math.abs(delta)} vs prev
    </span>
  );
}

function PeriodCard({ period }: { period: RecapPeriod }) {
  return (
    <section className="rounded-3xl bg-white/8 p-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wide text-white/60">
          {period.label}
        </h2>
        <Trend delta={period.delta} />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3">
        <Metric label="Caught" value={period.count} />
        <Metric label="New breeds" value={period.newBreeds} />
        <Metric label="Types seen" value={period.distinctTypes} />
      </div>

      {period.count > 0 ? (
        <div className="mt-3 space-y-2">
          {period.rarest && <RarestRow card={period.rarest} />}
          {period.busiestDay && (
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-2.5">
              <span className="text-sm text-white/60">Busiest day</span>
              <span className="text-sm font-semibold text-white">
                {period.busiestDay.label} · {period.busiestDay.count}{" "}
                {period.busiestDay.count === 1 ? "catch" : "catches"}
              </span>
            </div>
          )}
        </div>
      ) : (
        <p className="mt-3 text-sm text-white/40">
          No catches in this window — go find a good boy or girl! 🐾
        </p>
      )}
    </section>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white/5 p-3 text-center">
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="text-[11px] uppercase tracking-wide text-white/45">
        {label}
      </div>
    </div>
  );
}

function RarestRow({ card }: { card: DogCard }) {
  const rarity = RARITY_META[card.rarity];
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-3 py-2.5">
      <div
        className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl"
        style={{ boxShadow: `0 0 12px ${rarity.glow}` }}
      >
        <Image
          src={card.imageDataUrl}
          alt={card.name}
          fill
          unoptimized
          sizes="44px"
          className="object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] uppercase tracking-wide text-white/45">
          Rarest catch
        </div>
        <div className="truncate text-sm font-semibold text-white">
          {card.nickname || card.name}
        </div>
      </div>
      <span
        className="shrink-0 rounded-full px-2.5 py-1 text-xs font-bold"
        style={{ backgroundColor: `${rarity.color}22`, color: rarity.color }}
      >
        {rarity.label}
      </span>
    </div>
  );
}
