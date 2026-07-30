"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CollectSheet } from "@/components/CollectSheet";
import { DetailModal } from "@/components/DetailModal";
import { DexTile } from "@/components/DexTile";
import { clearAllCards, getAllCards } from "@/lib/storage";
import { shareCollection } from "@/lib/share";
import { RARITIES, type DogCard, type Rarity } from "@/lib/types";

export default function Home() {
  const [cards, setCards] = useState<DogCard[] | null>(null);
  const [captureFile, setCaptureFile] = useState<File | null>(null);
  const [selected, setSelected] = useState<DogCard | null>(null);
  const [query, setQuery] = useState("");
  const [rarityFilter, setRarityFilter] = useState<Rarity | "All">("All");
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function refresh() {
    setCards(await getAllCards());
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
    return cards.filter((c) => {
      if (rarityFilter !== "All" && c.rarity !== rarityFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.nickname.toLowerCase().includes(q) ||
        c.species.toLowerCase().includes(q) ||
        c.types.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [cards, query, rarityFilter]);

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

  async function handleReset() {
    setResetting(true);
    try {
      await clearAllCards();
      setCards([]);
      setQuery("");
      setRarityFilter("All");
      setSelected(null);
      setConfirmReset(false);
    } finally {
      setResetting(false);
    }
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
        {hasCards && (
          <button
            onClick={() => cards && shareCollection(cards)}
            className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/85 active:scale-95"
          >
            Share dex
          </button>
        )}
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
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, breed or type…"
            className="w-full rounded-2xl bg-white/8 px-4 py-3 text-white placeholder:text-white/35 outline-none focus:ring-2 focus:ring-rose-400"
          />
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
        <EmptyState onScan={() => fileRef.current?.click()} />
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

      {hasCards && (
        <div className="mt-10 flex justify-center">
          <button
            onClick={() => setConfirmReset(true)}
            className="rounded-full px-4 py-2 text-xs font-semibold text-white/40 transition hover:text-rose-300 active:scale-95"
          >
            Reset Doggydex
          </button>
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

      {confirmReset && (
        <ResetDialog
          count={cards?.length ?? 0}
          busy={resetting}
          onCancel={() => setConfirmReset(false)}
          onConfirm={handleReset}
        />
      )}
    </main>
  );
}

function ResetDialog({
  count,
  busy,
  onCancel,
  onConfirm,
}: {
  count: number;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6 backdrop-blur-sm"
      onClick={busy ? undefined : onCancel}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-[#141a2e] p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-5xl">🗑️</div>
        <h2 className="mt-4 text-xl font-bold text-white">Reset your Doggydex?</h2>
        <p className="mt-2 text-sm text-white/60">
          This permanently deletes all {count} dog{count === 1 ? "" : "s"} from
          this device. This can&apos;t be undone.
        </p>
        <div className="mt-6 flex gap-3">
          <button
            onClick={onCancel}
            disabled={busy}
            className="flex-1 rounded-2xl bg-white/10 py-3 text-sm font-semibold text-white/85 active:scale-95 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            className="flex-1 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 py-3 text-sm font-extrabold text-white active:scale-95 disabled:opacity-60"
          >
            {busy ? "Deleting…" : "Delete all"}
          </button>
        </div>
      </div>
    </div>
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

function EmptyState({ onScan }: { onScan: () => void }) {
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
    </div>
  );
}
