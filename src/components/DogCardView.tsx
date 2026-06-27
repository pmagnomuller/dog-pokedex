import Image from "next/image";
import { dexLabel, RARITY_META } from "@/lib/theme";
import type { DogCard } from "@/lib/types";
import { StatBars } from "./StatBars";
import { TypeBadges } from "./TypeBadges";

export function DogCardView({ card }: { card: DogCard }) {
  const rarity = RARITY_META[card.rarity];
  const isFoil = rarity.order >= 4;

  return (
    <div
      className="relative overflow-hidden rounded-3xl border bg-gradient-to-b from-[#171f3d] to-[#0e1430] p-4 shadow-2xl"
      style={{ borderColor: rarity.color, boxShadow: `0 0 40px ${rarity.glow}` }}
    >
      {isFoil && (
        <div className="holo pointer-events-none absolute inset-0 opacity-40 mix-blend-screen" />
      )}

      <div className="relative flex items-center justify-between">
        <span className="font-mono text-sm font-bold text-white/80">
          {dexLabel(card.dexNumber)}
        </span>
        <span
          className="rounded-full px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider"
          style={{ color: rarity.color, backgroundColor: `${rarity.color}22` }}
        >
          {card.rarity}
        </span>
      </div>

      <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-2xl ring-1 ring-white/15">
        <Image
          src={card.imageDataUrl}
          alt={card.name}
          fill
          unoptimized
          className="object-cover"
          sizes="(max-width: 640px) 100vw, 480px"
        />
      </div>

      <div className="relative mt-3">
        <h2 className="text-2xl font-extrabold leading-tight text-white">
          {card.nickname || card.name}
        </h2>
        <p className="text-sm text-white/60">
          {card.species}
          {card.breedConfidence > 0 && (
            <span className="text-white/40">
              {" "}
              · {Math.round(card.breedConfidence * 100)}% match
            </span>
          )}
        </p>
      </div>

      <div className="relative mt-3">
        <TypeBadges types={card.types} />
      </div>

      <div className="relative mt-4">
        <StatBars stats={card.stats} rarity={card.rarity} />
      </div>

      <p className="relative mt-4 text-sm italic leading-relaxed text-white/75">
        “{card.flavorText}”
      </p>

      <div className="relative mt-3 flex flex-wrap gap-1.5">
        {card.characteristics.map((c) => (
          <span
            key={c}
            className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-white/70"
          >
            {c}
          </span>
        ))}
      </div>

      <dl className="relative mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center">
        <Meta label="Size" value={card.size} />
        <Meta label="Coat" value={card.coat} />
        <Meta label="Age" value={card.estimatedAgeStage} />
      </dl>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wide text-white/40">
        {label}
      </dt>
      <dd className="mt-0.5 text-xs font-medium capitalize text-white/85">
        {value}
      </dd>
    </div>
  );
}
