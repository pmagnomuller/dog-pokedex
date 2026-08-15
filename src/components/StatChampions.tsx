import Image from "next/image";
import { computeChampions } from "@/lib/champions";
import type { DogCard } from "@/lib/types";

export function StatChampions({
  cards,
  onPick,
}: {
  cards: DogCard[];
  onPick: (card: DogCard) => void;
}) {
  const champions = computeChampions(cards);
  if (champions.length === 0) return null;

  return (
    <section className="mt-5">
      <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-white/80">
        <span>🏆</span> Stat champions
      </h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {champions.map((ch) => (
          <button
            key={ch.stat}
            onClick={() => onPick(ch.card)}
            className="flex items-center gap-2.5 rounded-2xl bg-white/8 p-2 text-left active:scale-[0.97]"
          >
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl">
              <Image
                src={ch.card.imageDataUrl}
                alt={ch.card.nickname || ch.card.name}
                fill
                unoptimized
                className="object-cover"
                sizes="44px"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-white/50">
                <span>{ch.emoji}</span>
                <span className="truncate">{ch.label}</span>
              </p>
              <p className="truncate text-sm font-bold leading-tight text-white">
                {ch.card.nickname || ch.card.name}
              </p>
              <p className="text-[11px] text-white/45">
                {ch.statLabel} {ch.value}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
