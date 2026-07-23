import Image from "next/image";
import { dexLabel, RARITY_META, TYPE_META } from "@/lib/theme";
import { isRecentlyCaught } from "@/lib/recency";
import type { DogCard } from "@/lib/types";

export function DexTile({
  card,
  onClick,
}: {
  card: DogCard;
  onClick: () => void;
}) {
  const rarity = RARITY_META[card.rarity];
  const foil = rarity.order >= 4;
  const isNew = isRecentlyCaught(card.createdAt);
  return (
    <button
      onClick={onClick}
      className="group relative overflow-hidden rounded-2xl border bg-[#141a33] text-left active:scale-[0.97]"
      style={{ borderColor: `${rarity.color}66` }}
    >
      <div className="relative aspect-square w-full overflow-hidden">
        <Image
          src={card.imageDataUrl}
          alt={card.name}
          fill
          unoptimized
          className="object-cover transition-transform duration-300 group-active:scale-105"
          sizes="(max-width: 640px) 50vw, 200px"
        />
        {foil && (
          <div className="holo pointer-events-none absolute inset-0 opacity-30 mix-blend-screen" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 to-transparent" />
        <span className="absolute left-1.5 top-1.5 rounded-md bg-black/55 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white/90">
          {dexLabel(card.dexNumber)}
        </span>
        {isNew && (
          <span className="absolute left-1.5 top-8 flex items-center gap-1 rounded-md bg-emerald-500/90 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            New
          </span>
        )}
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
          <p className="truncate text-[11px] text-white/60">{card.species}</p>
        </div>
      </div>
      <div className="flex gap-1 p-1.5">
        {card.types.map((t) => (
          <span
            key={t}
            className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${TYPE_META[t].bg}`}
            title={t}
          >
            {TYPE_META[t].emoji}
          </span>
        ))}
      </div>
    </button>
  );
}
