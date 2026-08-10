"use client";

import { useEffect, useRef, useState } from "react";

type Tip = { emoji: string; title: string; body: string };

const TIPS: Tip[] = [
  {
    emoji: "📸",
    title: "Snap any dog",
    body: "Tap “Scan a dog”, point your camera at a good boy or girl, and we’ll identify the breed for you.",
  },
  {
    emoji: "✨",
    title: "Collect rare cards",
    body: "Every dog becomes a stat card with a rarity — from Common all the way up to Mythic. Gotta pet ’em all!",
  },
  {
    emoji: "📝",
    title: "Make them yours",
    body: "Give each pup a nickname and jot notes about where you met them. Search finds any of it later.",
  },
  {
    emoji: "🔒",
    title: "Stays on your device",
    body: "Your whole dex lives privately on this device — no account, no cloud, no sign-up needed.",
  },
];

const ROTATE_MS = 5000;

export function TipsCarousel({ onDismiss }: { onDismiss: () => void }) {
  const [index, setIndex] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timer.current = setInterval(() => {
      setIndex((i) => (i + 1) % TIPS.length);
    }, ROTATE_MS);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  function goTo(next: number) {
    if (timer.current) clearInterval(timer.current);
    setIndex((next + TIPS.length) % TIPS.length);
    timer.current = setInterval(() => {
      setIndex((i) => (i + 1) % TIPS.length);
    }, ROTATE_MS);
  }

  const tip = TIPS[index];

  return (
    <section className="animate-float relative mt-6 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-rose-500/15 to-white/5 p-5">
      <button
        onClick={onDismiss}
        aria-label="Dismiss tips"
        className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-sm text-white/60 active:scale-90"
      >
        ✕
      </button>

      <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-300/80">
        New here? Quick tips
      </p>

      <div className="mt-3 flex items-start gap-3">
        <div className="text-3xl leading-none">{tip.emoji}</div>
        <div className="min-w-0">
          <h3 className="text-base font-bold text-white">{tip.title}</h3>
          <p className="mt-1 text-sm leading-snug text-white/60">{tip.body}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-1.5">
          {TIPS.map((t, i) => (
            <button
              key={t.title}
              onClick={() => goTo(i)}
              aria-label={`Show tip ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-5 bg-rose-400" : "w-1.5 bg-white/25"
              }`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => goTo(index - 1)}
            aria-label="Previous tip"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/70 active:scale-90"
          >
            ‹
          </button>
          <button
            onClick={() => goTo(index + 1)}
            aria-label="Next tip"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/70 active:scale-90"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
