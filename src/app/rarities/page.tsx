"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAllCards } from "@/lib/storage";
import { RARITY_META } from "@/lib/theme";
import { buildRarityProfiles, type RarityProfile } from "@/lib/rarityProfiles";
import { STAT_LABELS, type DogCard, type DogStats } from "@/lib/types";

export default function RaritiesPage() {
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

  const profiles = cards ? buildRarityProfiles(cards) : [];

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
            Rarity profiles
          </h1>
          <p className="text-sm text-white/50">Average stats by rarity tier</p>
        </div>
      </header>

      {cards === null ? (
        <div className="mt-20 text-center text-white/40">Loading…</div>
      ) : profiles.length === 0 ? (
        <div className="mt-16 text-center text-white/40">
          Catch some dogs to see how each rarity tier stacks up.
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {profiles.map((p) => (
            <ProfileCard key={p.rarity} profile={p} />
          ))}
        </div>
      )}
    </main>
  );
}

function ProfileCard({ profile }: { profile: RarityProfile }) {
  const meta = RARITY_META[profile.rarity];
  const keys = Object.keys(STAT_LABELS) as (keyof DogStats)[];
  return (
    <section
      className="rounded-3xl bg-white/[0.06] p-4"
      style={{ boxShadow: `inset 0 0 0 1px ${meta.glow}` }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: meta.color, boxShadow: `0 0 8px ${meta.glow}` }}
          />
          <h2 className="text-lg font-black text-white">{meta.label}</h2>
          <span className="text-xs font-semibold text-white/45">
            {profile.count} {profile.count === 1 ? "dog" : "dogs"}
          </span>
        </div>
        <div className="text-right">
          <div
            className="text-xl font-black tabular-nums"
            style={{ color: meta.color }}
          >
            {profile.avgPower}
          </div>
          <div className="text-[10px] uppercase tracking-wide text-white/40">
            avg power
          </div>
        </div>
      </div>

      <p className="mt-2 text-xs text-white/55">
        Strongest trait:{" "}
        <span className="font-semibold text-white/80">
          {STAT_LABELS[profile.topStat]}
        </span>
      </p>

      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
        {keys.map((k) => (
          <div key={k}>
            <div className="mb-1 flex items-baseline justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wide text-white/60">
                {STAT_LABELS[k]}
              </span>
              <span className="text-xs font-bold tabular-nums text-white/80">
                {profile.avg[k]}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${profile.avg[k]}%`,
                  backgroundColor: meta.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
