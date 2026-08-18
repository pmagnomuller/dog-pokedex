"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAllCards } from "@/lib/storage";
import { computeTypeProfiles, type TypeProfile } from "@/lib/typeProfiles";
import { TYPE_META } from "@/lib/theme";
import { STAT_LABELS, type DogCard, type DogStats } from "@/lib/types";

const STAT_KEYS = Object.keys(STAT_LABELS) as (keyof DogStats)[];

export default function TypesPage() {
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

  const profiles = computeTypeProfiles(cards ?? []);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-16 pt-6">
      <header className="flex items-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-white/10 px-3 py-2 text-sm font-semibold text-white/85 active:scale-95"
        >
          ← Back
        </Link>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Type profiles
          </h1>
          <p className="text-sm text-white/50">
            Average stats for each type you&apos;ve caught
          </p>
        </div>
      </header>

      {cards === null ? (
        <div className="mt-20 text-center text-white/40">Loading profiles…</div>
      ) : profiles.length === 0 ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <div className="animate-float text-6xl">📊</div>
          <p className="mt-6 max-w-xs text-sm text-white/55">
            Catch some dogs first — their types will build up profiles here.
          </p>
          <Link
            href="/"
            className="mt-6 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 px-6 py-3 text-base font-extrabold text-white shadow-lg shadow-red-900/40 active:scale-95"
          >
            📸 Scan a dog
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {profiles.map((p) => (
            <ProfileCard key={p.type} profile={p} />
          ))}
        </div>
      )}
    </main>
  );
}

function ProfileCard({ profile }: { profile: TypeProfile }) {
  const meta = TYPE_META[profile.type];
  return (
    <div className="rounded-2xl bg-white/8 p-4">
      <div className="flex items-center gap-3">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${meta.bg}`}
        >
          {meta.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg font-black text-white">{profile.type}</h2>
            <span className="text-xs font-semibold text-white/50">
              {profile.count} {profile.count === 1 ? "dog" : "dogs"}
            </span>
          </div>
          <p className="text-[11px] uppercase tracking-wide text-white/45">
            Overall {profile.overall} · best {STAT_LABELS[profile.topStat]}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
        {STAT_KEYS.map((k) => {
          const value = profile.averages[k];
          const isTop = k === profile.topStat;
          return (
            <div key={k}>
              <div className="mb-1 flex items-baseline justify-between">
                <span
                  className={`text-[11px] font-medium uppercase tracking-wide ${
                    isTop ? "text-white/80" : "text-white/55"
                  }`}
                >
                  {STAT_LABELS[k]}
                </span>
                <span className="text-xs font-bold tabular-nums text-white/80">
                  {value}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all ${
                    isTop ? "bg-rose-400" : "bg-white/35"
                  }`}
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
