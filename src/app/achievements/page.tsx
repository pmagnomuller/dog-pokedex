"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  computeAchievements,
  TIER_META,
  type Achievement,
} from "@/lib/achievements";
import { getAllCards } from "@/lib/storage";
import type { DogCard } from "@/lib/types";

export default function AchievementsPage() {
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

  const achievements = useMemo(
    () => computeAchievements(cards ?? []),
    [cards],
  );
  const unlocked = achievements.filter((a) => a.unlocked).length;
  const pct = achievements.length
    ? Math.round((unlocked / achievements.length) * 100)
    : 0;

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-20 pt-6">
      <header className="flex items-center gap-3">
        <Link
          href="/"
          aria-label="Back to dex"
          className="rounded-full bg-white/10 px-3 py-2 text-sm font-semibold text-white/85 active:scale-95"
        >
          ←
        </Link>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Achievements
          </h1>
          <p className="text-sm text-white/50">Milestones on your dog journey 🏅</p>
        </div>
      </header>

      {cards === null ? (
        <div className="mt-20 text-center text-white/40">Loading badges…</div>
      ) : (
        <>
          <div className="mt-5 rounded-2xl bg-white/8 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-white/80">
                {unlocked} of {achievements.length} unlocked
              </span>
              <span className="text-sm font-black tabular-nums text-rose-300">
                {pct}%
              </span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {achievements.map((a) => (
              <BadgeCard key={a.id} achievement={a} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}

function BadgeCard({ achievement: a }: { achievement: Achievement }) {
  const tier = TIER_META[a.tier];
  const progress = Math.round((a.current / a.target) * 100);
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-3.5 transition ${
        a.unlocked ? "bg-[#151b34]" : "bg-white/[0.04]"
      }`}
      style={{
        borderColor: a.unlocked ? `${tier.color}88` : "rgba(255,255,255,0.08)",
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl"
          style={{
            backgroundColor: a.unlocked ? `${tier.color}22` : "rgba(255,255,255,0.05)",
            filter: a.unlocked ? "none" : "grayscale(1)",
            opacity: a.unlocked ? 1 : 0.55,
          }}
        >
          {a.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3
              className={`truncate text-sm font-bold ${
                a.unlocked ? "text-white" : "text-white/60"
              }`}
            >
              {a.title}
            </h3>
            <span
              className="shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide"
              style={{
                color: a.unlocked ? tier.color : "rgba(255,255,255,0.4)",
                backgroundColor: a.unlocked
                  ? `${tier.color}1f`
                  : "rgba(255,255,255,0.06)",
              }}
            >
              {tier.label}
            </span>
          </div>
          <p className="mt-0.5 text-xs leading-snug text-white/55">
            {a.description}
          </p>
          {a.unlocked ? (
            <p
              className="mt-1.5 text-xs font-bold"
              style={{ color: tier.color }}
            >
              ✓ Unlocked
            </p>
          ) : (
            <div className="mt-2">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-white/30 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-1 text-[11px] tabular-nums text-white/45">
                {a.current} / {a.target}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
