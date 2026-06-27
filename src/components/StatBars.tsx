import { RARITY_META } from "@/lib/theme";
import { STAT_LABELS, type DogStats, type Rarity } from "@/lib/types";

export function StatBars({
  stats,
  rarity,
}: {
  stats: DogStats;
  rarity: Rarity;
}) {
  const color = RARITY_META[rarity].color;
  const keys = Object.keys(STAT_LABELS) as (keyof DogStats)[];
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-2">
      {keys.map((k) => (
        <div key={k}>
          <div className="mb-1 flex items-baseline justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wide text-white/60">
              {STAT_LABELS[k]}
            </span>
            <span className="text-xs font-bold tabular-nums text-white/80">
              {stats[k]}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${stats[k]}%`, backgroundColor: color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
