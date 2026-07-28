import Image from "next/image";
import { dexLabel, RARITY_META, TYPE_META } from "@/lib/theme";
import type { DogCard } from "@/lib/types";

export function DexRow({
  card,
  onClick,
}: {
  card: DogCard;
  onClick: () => void;
}) {
  const rarity = RARITY_META[card.rarity];
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-3 rounded-2xl border bg-[#141a33] p-2 text-left active:scale-[0.99]"
      style={{ borderColor: `${rarity.color}66` }}
    >
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
        <Image
          src={card.imageDataUrl}
          alt={card.name}
          fill
          unoptimized
          className="object-cover"
          sizes="56px"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold text-white/45">
            {dexLabel(card.dexNumber)}
          </span>
          <p className="truncate text-sm font-bold leading-tight text-white">
            {card.nickname || card.name}
          </p>
        </div>
        <p className="truncate text-[11px] text-white/55">{card.species}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <div className="hidden gap-1 sm:flex">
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
        <span
          className="rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase"
          style={{ color: rarity.color, backgroundColor: "rgba(0,0,0,0.35)" }}
        >
          {card.rarity}
        </span>
      </div>
    </button>
  );
}
