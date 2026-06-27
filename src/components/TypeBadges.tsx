import { TYPE_META } from "@/lib/theme";
import type { DogType } from "@/lib/types";

export function TypeBadges({
  types,
  size = "md",
}: {
  types: DogType[];
  size?: "sm" | "md";
}) {
  const pad = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-3 py-1 text-sm";
  return (
    <div className="flex flex-wrap gap-1.5">
      {types.map((t) => {
        const meta = TYPE_META[t];
        return (
          <span
            key={t}
            className={`inline-flex items-center gap-1 rounded-full font-semibold shadow-sm ${pad} ${meta.bg} ${meta.text}`}
          >
            <span aria-hidden>{meta.emoji}</span>
            {t}
          </span>
        );
      })}
    </div>
  );
}
