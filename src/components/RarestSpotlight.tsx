import Image from "next/image";
import { RARITY_META, TYPE_META } from "@/lib/theme";
import type { DogCard } from "@/lib/types";

export function RarestSpotlight({
  card,
  onClick,
}: {
  card: DogCard;
  onClick: () => void;
}) {
  const rarity = RARITY_META[card.rarity];
  const foil = rarity.order >= 4;
  return (
    <button
      onClick={onClick}
      className="group relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border bg-[#141a33] p-3 text-left active:scale-[0.99]"
      style={{
        borderColor: `${rarity.color}66`,
        boxShadow: `0 0 20px -6px ${rarity.glow}`,
      }}
    >
      <div
        className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl"
        style={{ boxShadow: `0 0 0 2px ${rarity.color}88` }}
      >
        <Image
          src={card.imageDataUrl}
          alt={card.name}
          fill
          unoptimized
          className="object-cover transition-transform duration-300 group-active:scale-105"
          sizes="64px"
        />
        {foil && (
          <div className="holo pointer-events-none absolute inset-0 opacity-40 mix-blend-screen" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-sm">👑</span>
          <span className="text-[11px] font-bold uppercase tracking-wide text-white/45">
            Rarest catch
          </span>
        </div>
        <p className="mt-0.5 truncate text-base font-bold leading-tight text-white">
          {card.nickname || card.name}
        </p>
        <p className="truncate text-xs text-white/55">{card.species}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <span
          className="rounded-md px-2 py-0.5 text-[11px] font-extrabold uppercase"
          style={{ color: rarity.color, backgroundColor: "rgba(0,0,0,0.4)" }}
        >
          {card.rarity}
        </span>
        <div className="flex gap-1">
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
      </div>
    </button>
  );
}
