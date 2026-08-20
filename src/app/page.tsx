"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CollectSheet } from "@/components/CollectSheet";
import { DetailModal } from "@/components/DetailModal";
import { DexTile } from "@/components/DexTile";
import { getAllCards, putCards } from "@/lib/storage";
import { shareCollection } from "@/lib/share";
import {
  ImportError,
  parseCollectionImport,
  planMerge,
} from "@/lib/importData";
import { RARITIES, type DogCard, type Rarity } from "@/lib/types";

export default function Home() {
  const [cards, setCards] = useState<DogCard[] | null>(null);
  const [captureFile, setCaptureFile] = useState<File | null>(null);
  const [selected, setSelected] = useState<DogCard | null>(null);
  const [query, setQuery] = useState("");
  const [rarityFilter, setRarityFilter] = useState<Rarity | "All">("All");
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const importMsgTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function refresh() {
    setCards(await getAllCards());
  }

  function flashImportMsg(msg: string) {
    setImportMsg(msg);
    if (importMsgTimer.current) clearTimeout(importMsgTimer.current);
    importMsgTimer.current = setTimeout(() => setImportMsg(null), 3500);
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

  useEffect(() => {
    return () => {
      if (importMsgTimer.current) clearTimeout(importMsgTimer.current);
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

  async function onImportPicked(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      const text = await f.text();
      const { cards: incoming, skipped } = parseCollectionImport(text);
      const existing = await getAllCards();
      const { toSave, added, duplicates } = planMerge(existing, incoming);
      await putCards(toSave);
      await refresh();
      flashImportMsg(summarizeImport(added, duplicates, skipped));
    } catch (err) {
      flashImportMsg(
        err instanceof ImportError
          ? err.message
          : "Couldn't read that backup file.",
      );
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
        <div className="flex items-center gap-2">
          <button
            onClick={() => importRef.current?.click()}
            className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/85 active:scale-95"
          >
            Import
          </button>
          {hasCards && (
            <button
              onClick={() => cards && shareCollection(cards)}
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/85 active:scale-95"
            >
              Share dex
            </button>
          )}
        </div>
      </header>

      {importMsg && (
        <div className="mt-4 rounded-2xl bg-white/8 px-4 py-3 text-sm text-white/80">
          {importMsg}
        </div>
      )}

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
        ref={importRef}
        type="file"
        accept="application/json,.json"
        onChange={onImportPicked}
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
    </main>
  );
}

function summarizeImport(
  added: number,
  duplicates: number,
  skipped: number,
): string {
  if (added === 0) {
    return duplicates > 0
      ? "Those dogs are already in your dex — nothing new to add."
      : "No new dogs were imported.";
  }
  const parts = [`Imported ${added} dog${added === 1 ? "" : "s"} 🐾`];
  if (duplicates > 0) parts.push(`${duplicates} already in your dex`);
  if (skipped > 0) parts.push(`${skipped} skipped`);
  return parts.join(" · ");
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
