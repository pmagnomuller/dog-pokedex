"use client";

import { useEffect, useRef, useState } from "react";
import { deleteCard, putCard } from "@/lib/storage";
import { shareCard, type ShareResult } from "@/lib/share";
import type { DogCard } from "@/lib/types";
import { DogCardView } from "./DogCardView";

const SWIPE_THRESHOLD = 60;

export function DetailModal({
  card,
  onClose,
  onChanged,
  onPrev,
  onNext,
  position,
}: {
  card: DogCard;
  onClose: () => void;
  onChanged: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  position?: { index: number; total: number };
}) {
  const [editing, setEditing] = useState(false);
  const [nickname, setNickname] = useState(card.nickname);
  const [notes, setNotes] = useState(card.notes);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  // Arrow-key navigation between cards (disabled while editing/confirming).
  useEffect(() => {
    if (editing || confirmDelete) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") onPrev?.();
      else if (e.key === "ArrowRight") onNext?.();
      else if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editing, confirmDelete, onPrev, onNext, onClose]);

  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  }

  function onTouchEnd(e: React.TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || editing) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
    if (dx > 0) onPrev?.();
    else onNext?.();
  }

  async function handleShare() {
    setBusy("share");
    try {
      const r: ShareResult = await shareCard(card);
      void r;
    } finally {
      setBusy(null);
    }
  }

  async function saveEdits() {
    await putCard({ ...card, nickname: nickname.trim(), notes: notes.trim() });
    setEditing(false);
    onChanged();
  }

  async function handleDelete() {
    await deleteCard(card.id);
    onChanged();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="no-scrollbar mx-auto flex h-full w-full max-w-lg flex-col overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent p-4">
          <button
            onClick={onClose}
            className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white/80 active:scale-95"
          >
            ‹ Back
          </button>
          {position && position.total > 1 && (
            <span className="rounded-full bg-white/10 px-3 py-1.5 font-mono text-xs font-semibold text-white/70">
              {position.index + 1} / {position.total}
            </span>
          )}
          <button
            onClick={() => setEditing((v) => !v)}
            className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white/80 active:scale-95"
          >
            {editing ? "Cancel" : "Edit"}
          </button>
        </div>

        <div className="px-4 pb-28">
          <div
            className="relative"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {onPrev && (
              <button
                onClick={onPrev}
                aria-label="Previous dog"
                className="absolute left-0 top-1/2 z-10 -translate-x-1 -translate-y-1/2 rounded-full bg-black/45 p-2 text-xl leading-none text-white/85 backdrop-blur active:scale-90"
              >
                ‹
              </button>
            )}
            {onNext && (
              <button
                onClick={onNext}
                aria-label="Next dog"
                className="absolute right-0 top-1/2 z-10 translate-x-1 -translate-y-1/2 rounded-full bg-black/45 p-2 text-xl leading-none text-white/85 backdrop-blur active:scale-90"
              >
                ›
              </button>
            )}
            <DogCardView
              card={{ ...card, nickname: editing ? nickname : card.nickname }}
            />
          </div>

          {editing ? (
            <div className="mt-4 space-y-3 rounded-2xl bg-white/5 p-4">
              <label className="block">
                <span className="text-xs uppercase tracking-wide text-white/50">
                  Nickname
                </span>
                <input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={40}
                  placeholder={card.name}
                  className="mt-1 w-full rounded-xl bg-white/10 px-3 py-2 text-white outline-none focus:ring-2 focus:ring-sky-400"
                />
              </label>
              <label className="block">
                <span className="text-xs uppercase tracking-wide text-white/50">
                  Notes
                </span>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  maxLength={280}
                  className="mt-1 w-full resize-none rounded-xl bg-white/10 px-3 py-2 text-white outline-none focus:ring-2 focus:ring-sky-400"
                />
              </label>
              <button
                onClick={saveEdits}
                className="w-full rounded-xl bg-sky-500 py-2.5 font-bold text-white active:scale-95"
              >
                Save changes
              </button>
            </div>
          ) : (
            card.notes && (
              <div className="mt-4 rounded-2xl bg-white/5 p-4">
                <p className="text-xs uppercase tracking-wide text-white/40">
                  Notes
                </p>
                <p className="mt-1 text-sm text-white/80">{card.notes}</p>
              </div>
            )
          )}

          <p className="mt-4 text-center text-xs text-white/40">
            Caught {new Date(card.createdAt).toLocaleDateString()} ·{" "}
            {card.source === "ai" ? "AI scan" : "demo scan"}
          </p>

          {!editing && (
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                onClick={handleShare}
                disabled={busy === "share"}
                className="rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 py-3 font-bold text-white active:scale-95 disabled:opacity-60"
              >
                {busy === "share" ? "…" : "Share card"}
              </button>
              <button
                onClick={() => setConfirmDelete(true)}
                className="rounded-2xl bg-white/10 py-3 font-bold text-rose-300 active:scale-95"
              >
                Release
              </button>
            </div>
          )}
        </div>
      </div>

      {confirmDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-6"
          onClick={() => setConfirmDelete(false)}
        >
          <div
            className="w-full max-w-xs rounded-2xl bg-[#171f3d] p-5 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-lg font-bold text-white">Release this dog?</p>
            <p className="mt-1 text-sm text-white/60">
              It&apos;ll be removed from your Doggydex.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setConfirmDelete(false)}
                className="flex-1 rounded-xl bg-white/10 py-2.5 font-medium text-white"
              >
                Keep
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-rose-600 py-2.5 font-bold text-white"
              >
                Release
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
