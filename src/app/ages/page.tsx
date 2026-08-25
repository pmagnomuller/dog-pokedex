"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAllCards } from "@/lib/storage";
import { buildAgeProfiles, type AgeProfile } from "@/lib/ageProfiles";
import { STAT_LABELS, type AgeStage, type DogCard } from "@/lib/types";

const AGE_META: Record<AgeStage, { emoji: string; color: string }> = {
  Puppy: { emoji: "🍼", color: "#f472b6" },
  Young: { emoji: "🐕", color: "#38bdf8" },
  Adult: { emoji: "🦴", color: "#34d399" },
  Senior: { emoji: "🎓", color: "#fbbf24" },
};

export default function AgesPage() {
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

  const profiles = cards ? buildAgeProfiles(cards) : [];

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
            Age profiles
          </h1>
          <p className="text-sm text-white/50">
            Average stats by life stage 🐾
          </p>
        </div>
      </header>

      {cards === null ? (
        <div className="mt-20 text-center text-white/40">Loading…</div>
      ) : profiles.length === 0 ? (
        <div className="mt-16 text-center text-white/40">
          Catch some dogs to see age-stage profiles.
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {profiles.map((p) => (
            <ProfileCard key={p.stage} profile={p} />
          ))}
        </div>
      )}
    </main>
  );
}

function ProfileCard({ profile }: { profile: AgeProfile }) {
  const meta = AGE_META[profile.stage];
  return (
    <div className="rounded-2xl bg-white/8 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl leading-none">{meta.emoji}</span>
          <div>
            <div className="text-lg font-black text-white">{profile.stage}</div>
            <div className="text-[11px] uppercase tracking-wide text-white/45">
              {profile.count} {profile.count === 1 ? "dog" : "dogs"} · strongest{" "}
              {STAT_LABELS[profile.topStat]}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div
            className="text-2xl font-black"
            style={{ color: meta.color }}
          >
            {profile.avgPower}
          </div>
          <div className="text-[11px] uppercase tracking-wide text-white/45">
            Avg power
          </div>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        {(Object.keys(STAT_LABELS) as (keyof typeof STAT_LABELS)[]).map(
          (key) => (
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
              <div className="w-8 shrink-0 text-right text-xs font-semibold text-white/80">
                {profile.avg[key]}
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
