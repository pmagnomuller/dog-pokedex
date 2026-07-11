"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getAllCards } from "@/lib/storage";
import { RARITY_META, TYPE_META, dexLabel } from "@/lib/theme";
import {
  DOG_TYPES,
  RARITIES,
  SIZES,
  STAT_LABELS,
  type DogCard,
  type DogStats,
} from "@/lib/types";

const STAT_KEYS = Object.keys(STAT_LABELS) as (keyof DogStats)[];

export default function StatsPage() {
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

  const insights = useMemo(() => {
    if (!cards || cards.length === 0) return null;

    const total = cards.length;
    const breeds = new Set(cards.map((c) => c.species)).size;

    const rarityCounts = RARITIES.map((r) => ({
      rarity: r,
      count: cards.filter((c) => c.rarity === r).length,
    }));

    const typeCounts = DOG_TYPES.map((t) => ({
      type: t,
      count: cards.filter((c) => c.types.includes(t)).length,
    }))
      .filter((t) => t.count > 0)
      .sort((a, b) => b.count - a.count);

    const sizeCounts = SIZES.map((s) => ({
      size: s,
      count: cards.filter((c) => c.size === s).length,
    })).filter((s) => s.count > 0);

    const avgStats = STAT_KEYS.map((k) => ({
      key: k,
      value: Math.round(
        cards.reduce((sum, c) => sum + (c.stats[k] ?? 0), 0) / total,
      ),
    }));

    const topStat = [...avgStats].sort((a, b) => b.value - a.value)[0];

    const rarest = [...cards].sort(
      (a, b) =>
        RARITY_META[b.rarity].order - RARITY_META[a.rarity].order ||
        a.createdAt - b.createdAt,
    )[0];

    return {
      total,
      breeds,
      rarityCounts,
      typeCounts,
      sizeCounts,
      avgStats,
      topStat,
      rarest,
    };
  }, [cards]);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-24 pt-6">
      <header className="flex items-center gap-3">
        <Link
          href="/"
          aria-label="Back to your dex"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg text-white/85 active:scale-95"
        >
          ‹
        </Link>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Dex Insights
          </h1>
          <p className="text-sm text-white/50">How your collection breaks down</p>
        </div>
      </header>

      {cards === null ? (
        <div className="mt-20 text-center text-white/40">Crunching numbers…</div>
      ) : !insights ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <div className="text-6xl">📊</div>
          <h2 className="mt-5 text-lg font-bold text-white">No data yet</h2>
          <p className="mt-2 max-w-xs text-sm text-white/55">
            Collect a few dogs and come back to see your breed, type and stat
            breakdowns.
          </p>
          <Link
            href="/"
            className="mt-6 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 px-7 py-3 text-base font-extrabold text-white shadow-lg shadow-red-900/40 active:scale-95"
          >
            Back to dex
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <section className="grid grid-cols-3 gap-3">
            <Stat label="Collected" value={insights.total} />
            <Stat label="Breeds" value={insights.breeds} />
            <Stat label="Types seen" value={insights.typeCounts.length} />
          </section>

          <Panel title="Rarity spread">
            <div className="space-y-2.5">
              {insights.rarityCounts.map(({ rarity, count }) => {
                const meta = RARITY_META[rarity];
                const pct = insights.total ? (count / insights.total) * 100 : 0;
                return (
                  <div key={rarity}>
                    <div className="mb-1 flex items-baseline justify-between">
                      <span
                        className="text-xs font-bold uppercase tracking-wide"
                        style={{ color: meta.color }}
                      >
                        {rarity}
                      </span>
                      <span className="text-xs font-bold tabular-nums text-white/70">
                        {count}
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: meta.color,
                          boxShadow: count ? `0 0 8px ${meta.glow}` : undefined,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel title="Type coverage">
            <div className="space-y-2.5">
              {insights.typeCounts.map(({ type, count }) => {
                const meta = TYPE_META[type];
                const max = insights.typeCounts[0].count || 1;
                const pct = (count / max) * 100;
                return (
                  <div key={type} className="flex items-center gap-3">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm ${meta.bg}`}
                      title={type}
                    >
                      {meta.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-baseline justify-between">
                        <span className="text-xs font-semibold text-white/75">
                          {type}
                        </span>
                        <span className="text-xs font-bold tabular-nums text-white/60">
                          {count}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full ${meta.bg}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel title="Average stats">
            <p className="mb-3 text-xs text-white/45">
              Your pack&apos;s strongest trait is{" "}
              <span className="font-semibold text-white/75">
                {STAT_LABELS[insights.topStat.key]}
              </span>
              .
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {insights.avgStats.map(({ key, value }) => (
                <div key={key}>
                  <div className="mb-1 flex items-baseline justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wide text-white/60">
                      {STAT_LABELS[key]}
                    </span>
                    <span className="text-xs font-bold tabular-nums text-white/80">
                      {value}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-rose-400 transition-all"
                      style={{ width: `${value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          {insights.sizeCounts.length > 0 && (
            <Panel title="Size mix">
              <div className="flex flex-wrap gap-2">
                {insights.sizeCounts.map(({ size, count }) => (
                  <span
                    key={size}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1.5 text-sm text-white/75"
                  >
                    {size}
                    <span className="rounded-full bg-white/12 px-1.5 text-xs font-bold tabular-nums text-white/85">
                      {count}
                    </span>
                  </span>
                ))}
              </div>
            </Panel>
          )}

          <Panel title="Rarest catch">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={insights.rarest.imageDataUrl}
                alt={insights.rarest.name}
                className="h-16 w-16 shrink-0 rounded-xl object-cover"
                style={{
                  border: `2px solid ${RARITY_META[insights.rarest.rarity].color}`,
                }}
              />
              <div className="min-w-0">
                <p className="truncate text-base font-bold text-white">
                  {insights.rarest.nickname || insights.rarest.name}
                </p>
                <p className="truncate text-sm text-white/55">
                  {dexLabel(insights.rarest.dexNumber)} ·{" "}
                  {insights.rarest.species}
                </p>
                <span
                  className="mt-1 inline-block text-xs font-extrabold uppercase tracking-wide"
                  style={{ color: RARITY_META[insights.rarest.rarity].color }}
                >
                  {insights.rarest.rarity}
                </span>
              </div>
            </div>
          </Panel>
        </div>
      )}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white/8 p-3 text-center">
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="text-[11px] uppercase tracking-wide text-white/45">
        {label}
      </div>
    </div>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl bg-white/[0.06] p-4">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-white/70">
        {title}
      </h2>
      {children}
    </section>
  );
}
