"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { DexTile } from "@/components/DexTile";
import { getAllCards } from "@/lib/storage";
import { dexLabel, RARITY_META } from "@/lib/theme";
import { STAT_LABELS, type DogCard, type DogStats } from "@/lib/types";

type Slot = "a" | "b";

const STAT_KEYS = Object.keys(STAT_LABELS) as (keyof DogStats)[];

function statTotal(card: DogCard): number {
  return STAT_KEYS.reduce((sum, k) => sum + card.stats[k], 0);
}

export default function BattlePage() {
  const [cards, setCards] = useState<DogCard[] | null>(null);
  const [aId, setAId] = useState<string | null>(null);
  const [bId, setBId] = useState<string | null>(null);
  const [picking, setPicking] = useState<Slot | null>(null);

  useEffect(() => {
    let active = true;
    getAllCards().then((c) => {
      if (active) setCards(c);
    });
    return () => {
      active = false;
    };
  }, []);

  const byId = useMemo(() => {
    const m = new Map<string, DogCard>();
    for (const c of cards ?? []) m.set(c.id, c);
    return m;
  }, [cards]);

  const a = aId ? byId.get(aId) ?? null : null;
  const b = bId ? byId.get(bId) ?? null : null;

  function pick(slot: Slot, id: string) {
    if (slot === "a") {
      setAId(id);
      if (bId === id) setBId(null);
    } else {
      setBId(id);
      if (aId === id) setAId(null);
    }
    setPicking(null);
  }

  function randomMatch() {
    if (!cards || cards.length < 2) return;
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setAId(shuffled[0].id);
    setBId(shuffled[1].id);
  }

  function swap() {
    setAId(bId);
    setBId(aId);
  }

  const enoughCards = (cards?.length ?? 0) >= 2;

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-24 pt-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Stat <span className="text-rose-400">Battle</span> ⚔️
          </h1>
          <p className="text-sm text-white/50">
            Pit two good dogs against each other
          </p>
        </div>
        <Link
          href="/"
          className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/85 active:scale-95"
        >
          ← Dex
        </Link>
      </header>

      {cards === null ? (
        <div className="mt-20 text-center text-white/40">Loading your dex…</div>
      ) : !enoughCards ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <div className="animate-float text-7xl">🥊</div>
          <h2 className="mt-6 text-xl font-bold text-white">
            Not enough contenders
          </h2>
          <p className="mt-2 max-w-xs text-sm text-white/55">
            You need at least two dogs in your Doggydex to start a battle. Go
            scan a few more good boys and girls!
          </p>
          <Link
            href="/"
            className="mt-6 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 px-8 py-3.5 text-lg font-extrabold text-white shadow-lg shadow-red-900/40 active:scale-95"
          >
            Back to the dex
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-stretch gap-2">
            <FighterSlot
              card={a}
              placeholder="Tap to pick"
              onPick={() => setPicking("a")}
            />
            <div className="flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-white/70">VS</span>
              <button
                onClick={swap}
                disabled={!a && !b}
                className="mt-2 rounded-full bg-white/10 px-2 py-1 text-xs font-semibold text-white/70 active:scale-90 disabled:opacity-30"
                title="Swap sides"
              >
                ⇄
              </button>
            </div>
            <FighterSlot
              card={b}
              placeholder="Tap to pick"
              onPick={() => setPicking("b")}
            />
          </div>

          <div className="mt-4 flex justify-center">
            <button
              onClick={randomMatch}
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/85 active:scale-95"
            >
              🎲 Random matchup
            </button>
          </div>

          {a && b ? (
            <Scorecard a={a} b={b} />
          ) : (
            <p className="mt-10 text-center text-sm text-white/40">
              Pick two dogs to see who comes out on top.
            </p>
          )}
        </>
      )}

      {picking && cards && (
        <FighterPicker
          cards={cards}
          disabledId={picking === "a" ? bId : aId}
          onClose={() => setPicking(null)}
          onPick={(id) => pick(picking, id)}
        />
      )}
    </main>
  );
}

function FighterSlot({
  card,
  placeholder,
  onPick,
}: {
  card: DogCard | null;
  placeholder: string;
  onPick: () => void;
}) {
  if (!card) {
    return (
      <button
        onClick={onPick}
        className="flex aspect-square flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/20 bg-white/5 text-white/40 active:scale-[0.97]"
      >
        <span className="text-4xl">＋</span>
        <span className="mt-1 text-xs font-semibold">{placeholder}</span>
      </button>
    );
  }
  const rarity = RARITY_META[card.rarity];
  return (
    <button
      onClick={onPick}
      className="group relative overflow-hidden rounded-2xl border bg-[#141a33] text-left active:scale-[0.97]"
      style={{
        borderColor: rarity.color,
        boxShadow: `0 0 24px ${rarity.glow}`,
      }}
    >
      <div className="relative aspect-square w-full overflow-hidden">
        <Image
          src={card.imageDataUrl}
          alt={card.name}
          fill
          unoptimized
          className="object-cover"
          sizes="(max-width: 640px) 45vw, 220px"
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/85 to-transparent" />
        <span
          className="absolute right-1.5 top-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase"
          style={{ color: rarity.color, backgroundColor: "rgba(0,0,0,0.55)" }}
        >
          {card.rarity}
        </span>
        <div className="absolute bottom-1.5 left-1.5 right-1.5">
          <p className="truncate text-sm font-bold leading-tight text-white">
            {card.nickname || card.name}
          </p>
          <p className="truncate text-[11px] text-white/60">
            {dexLabel(card.dexNumber)} · {statTotal(card)} pts
          </p>
        </div>
      </div>
    </button>
  );
}

function Scorecard({ a, b }: { a: DogCard; b: DogCard }) {
  const rounds = STAT_KEYS.map((k) => {
    const av = a.stats[k];
    const bv = b.stats[k];
    return { key: k, av, bv, winner: av === bv ? "tie" : av > bv ? "a" : "b" };
  });

  const aWins = rounds.filter((r) => r.winner === "a").length;
  const bWins = rounds.filter((r) => r.winner === "b").length;
  const aTotal = statTotal(a);
  const bTotal = statTotal(b);

  let champion: "a" | "b" | "tie";
  if (aWins !== bWins) champion = aWins > bWins ? "a" : "b";
  else if (aTotal !== bTotal) champion = aTotal > bTotal ? "a" : "b";
  else champion = "tie";

  const champCard = champion === "a" ? a : champion === "b" ? b : null;
  const champColor = champCard ? RARITY_META[champCard.rarity].color : "#fff";

  return (
    <div className="mt-6">
      <div
        className="rounded-2xl border p-4 text-center"
        style={{
          borderColor: `${champColor}88`,
          background: `linear-gradient(180deg, ${champColor}1f, transparent)`,
        }}
      >
        {champion === "tie" ? (
          <p className="text-lg font-black text-white">
            🤝 It&apos;s a dead heat!
          </p>
        ) : (
          <>
            <p className="text-xs font-semibold uppercase tracking-widest text-white/50">
              Winner
            </p>
            <p className="mt-1 text-xl font-black text-white">
              🏆 {champCard!.nickname || champCard!.name}
            </p>
            <p className="mt-0.5 text-sm text-white/60">
              takes it {Math.max(aWins, bWins)}–{Math.min(aWins, bWins)} across
              the stats
            </p>
          </>
        )}
        <div className="mt-3 flex items-center justify-center gap-6 text-sm">
          <ScoreTag label={a.nickname || a.name} wins={aWins} total={aTotal} won={champion === "a"} />
          <ScoreTag label={b.nickname || b.name} wins={bWins} total={bTotal} won={champion === "b"} />
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {rounds.map((r) => (
          <StatRow
            key={r.key}
            label={STAT_LABELS[r.key]}
            av={r.av}
            bv={r.bv}
            winner={r.winner as "a" | "b" | "tie"}
            aColor={RARITY_META[a.rarity].color}
            bColor={RARITY_META[b.rarity].color}
          />
        ))}
      </div>
    </div>
  );
}

function ScoreTag({
  label,
  wins,
  total,
  won,
}: {
  label: string;
  wins: number;
  total: number;
  won: boolean;
}) {
  return (
    <div className={won ? "text-white" : "text-white/55"}>
      <div className="max-w-[8rem] truncate text-sm font-bold">{label}</div>
      <div className="text-[11px] uppercase tracking-wide">
        {wins} rounds · {total} pts
      </div>
    </div>
  );
}

function StatRow({
  label,
  av,
  bv,
  winner,
  aColor,
  bColor,
}: {
  label: string;
  av: number;
  bv: number;
  winner: "a" | "b" | "tie";
  aColor: string;
  bColor: string;
}) {
  const total = av + bv || 1;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs font-bold tabular-nums">
        <span className={winner === "a" ? "text-white" : "text-white/45"}>
          {av}
          {winner === "a" && " ▸"}
        </span>
        <span className="text-[10px] font-medium uppercase tracking-widest text-white/45">
          {label}
        </span>
        <span className={winner === "b" ? "text-white" : "text-white/45"}>
          {winner === "b" && "◂ "}
          {bv}
        </span>
      </div>
      <div className="flex h-2.5 items-center gap-0.5">
        <div className="flex h-full flex-1 justify-end overflow-hidden rounded-l-full bg-white/10">
          <div
            className="h-full rounded-l-full transition-all"
            style={{
              width: `${(av / total) * 100}%`,
              backgroundColor: aColor,
              opacity: winner === "b" ? 0.4 : 1,
            }}
          />
        </div>
        <div className="flex h-full flex-1 overflow-hidden rounded-r-full bg-white/10">
          <div
            className="h-full rounded-r-full transition-all"
            style={{
              width: `${(bv / total) * 100}%`,
              backgroundColor: bColor,
              opacity: winner === "a" ? 0.4 : 1,
            }}
          />
        </div>
      </div>
    </div>
  );
}

function FighterPicker({
  cards,
  disabledId,
  onClose,
  onPick,
}: {
  cards: DogCard[];
  disabledId: string | null;
  onClose: () => void;
  onPick: (id: string) => void;
}) {
  return (
    <div
      className="fixed inset-0 z-40 flex flex-col bg-[#0b1020]/95 backdrop-blur"
      onClick={onClose}
    >
      <div
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col overflow-hidden px-4 pt-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Choose a challenger</h2>
          <button
            onClick={onClose}
            className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold text-white/85 active:scale-95"
          >
            Cancel
          </button>
        </div>
        <div className="no-scrollbar mt-4 grid grid-cols-2 gap-3 overflow-y-auto pb-6 sm:grid-cols-3">
          {cards.map((c) => (
            <div
              key={c.id}
              className={c.id === disabledId ? "pointer-events-none opacity-30" : ""}
            >
              <DexTile card={c} onClick={() => onPick(c.id)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
