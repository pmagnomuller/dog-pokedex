import { RARITY_META } from "@/lib/theme";
import { type DogStats, type Rarity } from "@/lib/types";

const STAT_ORDER: (keyof DogStats)[] = [
  "cuteness",
  "energy",
  "friendliness",
  "stamina",
  "fluffiness",
  "intelligence",
];

const SHORT_LABEL: Record<keyof DogStats, string> = {
  cuteness: "Cute",
  energy: "Energy",
  friendliness: "Friend",
  stamina: "Stamina",
  fluffiness: "Fluff",
  intelligence: "Smart",
};

const CX = 110;
const CY = 104;
const R = 74;
const RINGS = [0.25, 0.5, 0.75, 1];

function point(index: number, fraction: number): [number, number] {
  const angle = (-90 + index * (360 / STAT_ORDER.length)) * (Math.PI / 180);
  const radius = R * fraction;
  return [CX + radius * Math.cos(angle), CY + radius * Math.sin(angle)];
}

function polygon(fractions: number[]): string {
  return fractions
    .map((f, i) => point(i, f).join(","))
    .join(" ");
}

export function StatRadar({
  stats,
  rarity,
}: {
  stats: DogStats;
  rarity: Rarity;
}) {
  const color = RARITY_META[rarity].color;
  const values = STAT_ORDER.map((k) => Math.max(0, Math.min(100, stats[k])) / 100);
  const dataPoints = polygon(values);

  return (
    <svg
      viewBox="0 0 220 208"
      className="mx-auto block w-full max-w-[280px]"
      role="img"
      aria-label="Stat radar chart"
    >
      {RINGS.map((ring) => (
        <polygon
          key={ring}
          points={polygon(STAT_ORDER.map(() => ring))}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={1}
        />
      ))}

      {STAT_ORDER.map((k, i) => {
        const [x, y] = point(i, 1);
        return (
          <line
            key={k}
            x1={CX}
            y1={CY}
            x2={x}
            y2={y}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={1}
          />
        );
      })}

      <polygon
        points={dataPoints}
        fill={color}
        fillOpacity={0.25}
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />

      {STAT_ORDER.map((k, i) => {
        const [x, y] = point(i, values[i]);
        return <circle key={k} cx={x} cy={y} r={2.5} fill={color} />;
      })}

      {STAT_ORDER.map((k, i) => {
        const [lx, ly] = point(i, 1.2);
        const anchor = Math.abs(lx - CX) < 6 ? "middle" : lx > CX ? "start" : "end";
        return (
          <text
            key={k}
            x={lx}
            y={ly}
            dy={ly < CY ? 0 : 6}
            textAnchor={anchor}
            className="fill-white/60"
            style={{ fontSize: "10px", fontWeight: 600 }}
          >
            {SHORT_LABEL[k]} {stats[k]}
          </text>
        );
      })}
    </svg>
  );
}
