"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAllCards } from "@/lib/storage";
import { buildCoatPalette, type CoatPalette } from "@/lib/coatPalette";
import type { DogCard } from "@/lib/types";

export default function CoatsPage() {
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

  const palette: CoatPalette | null = cards ? buildCoatPalette(cards) : null;
  const hasData = palette !== null && palette.slices.length > 0;
  const maxCount = hasData
    ? Math.max(...palette!.slices.map((s) => s.count))
    : 0;

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-32 pt-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Coat <span className="text-rose-400">palette</span>
          </h1>
          <p className="text-sm text-white/50">The colors of your pack 🎨</p>
        </div>
        <Link
          href="/"
          className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/85 active:scale-95"
        >
          ← Back
        </Link>
      </header>

      {cards === null ? (
        <div className="mt-20 text-center text-white/40">Loading colors…</div>
      ) : !hasData ? (
        <div className="mt-16 text-center text-white/40">
          {palette && palette.total > 0
            ? "No recognizable coat colors yet."
            : "Collect some dogs to see your coat palette."}
        </div>
      ) : (
        <>
          <div className="mt-6 space-y-3">
            {palette!.slices.map((s) => (
              <div
                key={s.key}
                className="rounded-2xl bg-white/8 p-4"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-8 w-8 flex-none rounded-full"
                    style={{
                      backgroundColor: s.swatch,
                      boxShadow: s.outline
                        ? "inset 0 0 0 1px rgba(255,255,255,0.25)"
                        : undefined,
                    }}
                  />
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between">
                      <span className="font-semibold text-white">
                        {s.label}
                      </span>
                      <span className="text-sm text-white/60">
                        {s.count}{" "}
                        <span className="text-white/40">({s.pct}%)</span>
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${
                            maxCount > 0 ? (s.count / maxCount) * 100 : 0
                          }%`,
                          backgroundColor: s.swatch,
                          boxShadow: s.outline
                            ? "inset 0 0 0 1px rgba(255,255,255,0.35)"
                            : undefined,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-6 text-center text-xs text-white/35">
            Colors are read from each card&apos;s coat description, so a
            multi-toned pup can count toward more than one color.
            {palette!.other > 0 && (
              <>
                {" "}
                {palette!.other} card{palette!.other === 1 ? "" : "s"} had no
                recognizable color.
              </>
            )}
          </p>
        </>
      )}
    </main>
  );
}
