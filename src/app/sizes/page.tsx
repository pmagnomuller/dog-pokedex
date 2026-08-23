"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAllCards } from "@/lib/storage";
import { buildSizeProfiles, type SizeProfile } from "@/lib/sizeProfiles";
import { STAT_LABELS, type DogCard, type DogStats, type Size } from "@/lib/types";

const SIZE_META: Record<Size, { emoji: string; color: string }> = {
  Tiny: { emoji: "🐾", color: "#f472b6" },
  Small: { emoji: "🐕", color: "#38bdf8" },
  Medium: { emoji: "🦮", color: "#34d399" },
  Large: { emoji: "🐕‍🦺", color: "#fbbf24" },
  Giant: { emoji: "🐺", color: "#a78bfa" },
};

const STAT_KEYS = Object.keys(STAT_LABELS) as (keyof DogStats)[];

export default function SizesPage() {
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

  const profiles = cards ? buildSizeProfiles(cards) : [];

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
            Size profiles
          </h1>
          <p className="text-sm text-white/50">Average stats by build 📏</p>
        </div>
      </header>

      {cards === null ? (
        <div className="mt-20 text-center text-white/40">Loading…</div>
      ) : profiles.length === 0 ? (
        <div className="mt-16 text-center text-white/40">
          Catch some dogs to see how their sizes stack up.
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {profiles.map((p) => (
            <ProfileCard key={p.size} profile={p} />
          ))}
        </div>
      )}
    </main>
  );
}

function ProfileCard({ profile }: { profile: SizeProfile }) {
  const meta = SIZE_META[profile.size];
  return (
    <div className="rounded-3xl bg-white/8 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl leading-none">{meta.emoji}</span>
          <div>
            <div className="text-lg font-black text-white">{profile.size}</div>
            <div className="text-[11px] uppercase tracking-wide text-white/45">
              {profile.count} {profile.count === 1 ? "dog" : "dogs"} · strongest{" "}
              {STAT_LABELS[profile.topStat]}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-white">{profile.avgPower}</div>
          <div className="text-[11px] uppercase tracking-wide text-white/45">
            Avg power
          </div>
        </div>
      </div>

      <div className="mt-3 space-y-1.5">
        {STAT_KEYS.map((key) => (
          <div key={key} className="flex items-center gap-2">
            <div className="w-24 shrink-0 text-xs text-white/60">
              {STAT_LABELS[key]}
            </div>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${profile.avg[key]}%`,
                  backgroundColor: meta.color,
                }}
              />
            </div>
            <div className="w-7 shrink-0 text-right text-xs font-semibold text-white/80">
              {profile.avg[key]}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
