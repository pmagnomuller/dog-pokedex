"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CollectSheet } from "@/components/CollectSheet";
import { DetailModal } from "@/components/DetailModal";
import { DexTile } from "@/components/DexTile";
import { getAllCards } from "@/lib/storage";
import { exportDex, importDex } from "@/lib/backup";
import { shareCollection } from "@/lib/share";
import { RARITIES, type DogCard, type Rarity } from "@/lib/types";

const SORTS = {
  recent: "Newest",
  oldest: "Oldest",
  dex: "Dex #",
  rarity: "Rarity",
  cuteness: "Cuteness",
} as const;
type SortKey = keyof typeof SORTS;

export default function Home() {
  const [cards, setCards] = useState<DogCard[] | null>(null);
  const [captureFile, setCaptureFile] = useState<File | null>(null);
  const [selected, setSelected] = useState<DogCard | null>(null);
  const [query, setQuery] = useState("");
  const [rarityFilter, setRarityFilter] = useState<Rarity | "All">("All");
  const [sort, setSort] = useState<SortKey>("recent");
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const restoreRef = useRef<HTMLInputElement>(null);

  function flash(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  }

  async function refresh() {
    setCards(await getAllCards());
  }

  async function handleExport() {
    setMenuOpen(false);
    try {
      const n = await exportDex();
      flash(`Backed up ${n} dog${n === 1 ? "" : "s"} to a file.`);
    } catch {
      flash("Couldn't create the backup.");
    }
  }

  async function onRestorePicked(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      const r = await importDex(f);
      await refresh();
      const parts = [`Restored ${r.added} dog${r.added === 1 ? "" : "s"}`];
      if (r.skipped > 0) parts.push(`${r.skipped} already in your dex`);
      flash(parts.join(" · "));
    } catch (err) {
      flash((err as Error)?.message ?? "Couldn't read that backup.");
    }
  }

  useEffect(() => {
    let active = true;
    getAllCards().then((c) => {
      if (active) setCards(c);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!cards) return [];
    const q = query.trim().toLowerCase();
    const matched = cards.filter((c) => {
      if (rarityFilter !== "All" && c.rarity !== rarityFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.nickname.toLowerCase().includes(q) ||
        c.species.toLowerCase().includes(q) ||
        c.types.some((t) => t.toLowerCase().includes(q))
      );
    });
    const rank = (r: Rarity) => RARITIES.indexOf(r);
    return matched.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.createdAt - b.createdAt;
        case "dex":
          return a.dexNumber - b.dexNumber;
        case "rarity":
          return rank(b.rarity) - rank(a.rarity) || b.createdAt - a.createdAt;
        case "cuteness":
          return b.stats.cuteness - a.stats.cuteness || b.createdAt - a.createdAt;
        default:
          return b.createdAt - a.createdAt;
      }
    });
  }, [cards, query, rarityFilter, sort]);

  const breeds = useMemo(
    () => new Set((cards ?? []).map((c) => c.species)).size,
    [cards],
  );
  const legendaries = useMemo(
    () =>
      (cards ?? []).filter(
        (c) => c.rarity === "Legendary" || c.rarity === "Mythic",
      ).length,
    [cards],
  );

  function onFilePicked(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) setCaptureFile(f);
    e.target.value = "";
  }

  const hasCards = (cards?.length ?? 0) > 0;

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-32 pt-6">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Doggy<span className="text-rose-400">dex</span>
          </h1>
          <p className="text-sm text-white/50">Gotta pet &apos;em all 🐾</p>
        </div>
        <div className="flex items-center gap-2">
          {hasCards && (
            <button
              onClick={() => cards && shareCollection(cards)}
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/85 active:scale-95"
            >
              Share dex
            </button>
          )}
          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="More options"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg font-bold text-white/85 active:scale-95"
            >
              ⋯
            </button>
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-white/10 bg-[#171f3d] shadow-xl shadow-black/40">
                  <MenuItem onClick={handleExport} disabled={!hasCards}>
                    ⬇️ Back up dex
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      setMenuOpen(false);
                      restoreRef.current?.click();
                    }}
                  >
                    ⬆️ Restore from backup
                  </MenuItem>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {hasCards && (
        <div className="mt-5 grid grid-cols-3 gap-3">
          <Stat label="Collected" value={cards!.length} />
          <Stat label="Breeds" value={breeds} />
          <Stat label="Legendary+" value={legendaries} />
        </div>
      )}

      {hasCards && (
        <div className="mt-5 space-y-3">
          <div className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, breed or type…"
              className="min-w-0 flex-1 rounded-2xl bg-white/8 px-4 py-3 text-white placeholder:text-white/35 outline-none focus:ring-2 focus:ring-rose-400"
            />
            <label className="relative shrink-0">
              <span className="sr-only">Sort dogs</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-full appearance-none rounded-2xl bg-white/8 py-3 pl-4 pr-9 text-sm font-semibold text-white/85 outline-none focus:ring-2 focus:ring-rose-400"
              >
                {(Object.keys(SORTS) as SortKey[]).map((k) => (
                  <option key={k} value={k} className="bg-[#171f3d]">
                    {SORTS[k]}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/45">
                ▾
              </span>
            </label>
          </div>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            <Chip
              active={rarityFilter === "All"}
              onClick={() => setRarityFilter("All")}
            >
              All
            </Chip>
            {RARITIES.map((r) => (
              <Chip
                key={r}
                active={rarityFilter === r}
                onClick={() => setRarityFilter(r)}
              >
                {r}
              </Chip>
            ))}
          </div>
        </div>
      )}

      {cards === null ? (
        <div className="mt-20 text-center text-white/40">Loading your dex…</div>
      ) : !hasCards ? (
        <EmptyState
          onScan={() => fileRef.current?.click()}
          onRestore={() => restoreRef.current?.click()}
        />
      ) : filtered.length === 0 ? (
        <div className="mt-16 text-center text-white/40">
          No dogs match that filter.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {filtered.map((c) => (
            <DexTile key={c.id} card={c} onClick={() => setSelected(c)} />
          ))}
        </div>
      )}

      {/* Floating scan button */}
      <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#0b1020] via-[#0b1020]/80 to-transparent pb-[max(1rem,env(safe-area-inset-bottom))] pt-8">
        <div className="mx-auto max-w-2xl px-4">
          <button
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 py-4 text-lg font-extrabold text-white shadow-lg shadow-red-900/40 active:scale-[0.98]"
          >
            <span className="text-2xl leading-none">📸</span> Scan a dog
          </button>
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={onFilePicked}
        className="hidden"
      />

      <input
        ref={restoreRef}
        type="file"
        accept="application/json,.json"
        onChange={onRestorePicked}
        className="hidden"
      />

      {toast && (
        <div className="fixed inset-x-0 bottom-28 z-[70] flex justify-center px-4">
          <div className="max-w-sm rounded-full bg-white/95 px-5 py-2.5 text-center text-sm font-semibold text-[#0b1020] shadow-lg">
            {toast}
          </div>
        </div>
      )}

      {captureFile && (
        <CollectSheet
          file={captureFile}
          onClose={() => setCaptureFile(null)}
          onSaved={() => {
            setCaptureFile(null);
            refresh();
          }}
        />
      )}

      {selected && (
        <DetailModal
          card={selected}
          onClose={() => setSelected(null)}
          onChanged={async () => {
            await refresh();
            const all = await getAllCards();
            setSelected(all.find((c) => c.id === selected.id) ?? null);
          }}
        />
      )}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white/8 p-3 text-center">
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="text-[11px] uppercase tracking-wide text-white/45">
        {label}
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
        active
          ? "bg-rose-500 text-white"
          : "bg-white/8 text-white/60 active:scale-95"
      }`}
    >
      {children}
    </button>
  );
}

function MenuItem({
  onClick,
  disabled,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-white/85 transition hover:bg-white/5 active:bg-white/10 disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function EmptyState({
  onScan,
  onRestore,
}: {
  onScan: () => void;
  onRestore: () => void;
}) {
  return (
    <div className="mt-16 flex flex-col items-center text-center">
      <div className="animate-float text-7xl">🐶</div>
      <h2 className="mt-6 text-xl font-bold text-white">
        Your Doggydex is empty
      </h2>
      <p className="mt-2 max-w-xs text-sm text-white/55">
        Out on a walk and spot a good boy or girl? Snap a photo to identify the
        breed and add them to your collection.
      </p>
      <button
        onClick={onScan}
        className="mt-6 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 px-8 py-3.5 text-lg font-extrabold text-white shadow-lg shadow-red-900/40 active:scale-95"
      >
        📸 Scan your first dog
      </button>
      <button
        onClick={onRestore}
        className="mt-4 text-sm font-semibold text-white/50 underline-offset-4 hover:underline active:scale-95"
      >
        Restore from a backup
      </button>
    </div>
  );
}
