import type { CompletionStats } from "@/lib/completion";

/**
 * Radial "dex completion" donut with a summary of type & rarity coverage.
 * Purely presentational — takes a precomputed CompletionStats.
 */
export function CompletionRing({ stats }: { stats: CompletionStats }) {
  const size = 76;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, stats.percent));
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="mt-5 flex items-center gap-4 rounded-2xl bg-white/8 p-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#completionGradient)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: "stroke-dashoffset 700ms ease" }}
          />
          <defs>
            <linearGradient id="completionGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-black leading-none text-white">
            {clamped}%
          </span>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="text-sm font-bold text-white">Dex completion</div>
        <p className="mt-0.5 text-[11px] text-white/45">
          Catch every type and rarity to fill your Doggydex.
        </p>
        <div className="mt-2 flex gap-4 text-[11px] font-semibold text-white/70">
          <span>
            <span className="text-white">{stats.typesCollected}</span>
            <span className="text-white/40">/{stats.totalTypes}</span> types
          </span>
          <span>
            <span className="text-white">{stats.raritiesCollected}</span>
            <span className="text-white/40">/{stats.totalRarities}</span>{" "}
            rarities
          </span>
        </div>
      </div>
    </div>
  );
}
