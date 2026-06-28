"use client";

import { useState } from "react";
import { formatCoords, getCurrentLocation, mapUrl } from "@/lib/geo";
import { deleteCard, putCard } from "@/lib/storage";
import { shareCard, type ShareResult } from "@/lib/share";
import type { DogCard, GeoPoint } from "@/lib/types";
import { DogCardView } from "./DogCardView";

export function DetailModal({
  card,
  onClose,
  onChanged,
}: {
  card: DogCard;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [nickname, setNickname] = useState(card.nickname);
  const [notes, setNotes] = useState(card.notes);
  const [location, setLocation] = useState<GeoPoint | null>(card.location);
  const [locating, setLocating] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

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
    await putCard({
      ...card,
      nickname: nickname.trim(),
      notes: notes.trim(),
      location,
    });
    setEditing(false);
    onChanged();
  }

  async function tagHere() {
    setLocating(true);
    try {
      const loc = await getCurrentLocation();
      if (loc) setLocation(loc);
    } finally {
      setLocating(false);
    }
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
          <button
            onClick={() => {
              if (editing) {
                setNickname(card.nickname);
                setNotes(card.notes);
                setLocation(card.location);
              }
              setEditing((v) => !v);
            }}
            className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white/80 active:scale-95"
          >
            {editing ? "Cancel" : "Edit"}
          </button>
        </div>

        <div className="px-4 pb-28">
          <DogCardView
            card={{ ...card, nickname: editing ? nickname : card.nickname }}
          />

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
              <div>
                <span className="text-xs uppercase tracking-wide text-white/50">
                  Location
                </span>
                <div className="mt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={tagHere}
                    disabled={locating}
                    className="flex-1 rounded-xl bg-white/10 px-3 py-2 text-sm font-medium text-white/85 active:scale-95 disabled:opacity-60"
                  >
                    {locating
                      ? "Locating…"
                      : location
                        ? `📍 ${formatCoords(location)}`
                        : "📍 Tag where you met them"}
                  </button>
                  {location && (
                    <button
                      type="button"
                      onClick={() => setLocation(null)}
                      className="rounded-xl bg-white/10 px-3 py-2 text-sm font-medium text-rose-300 active:scale-95"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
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

          {!editing && card.location && (
            <a
              href={mapUrl(card.location)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-white/5 p-4 active:scale-[0.99]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="text-base leading-none">📍</span>
                <span className="min-w-0">
                  <span className="block text-xs uppercase tracking-wide text-white/40">
                    Met here
                  </span>
                  <span className="block truncate text-sm text-white/80">
                    {formatCoords(card.location)}
                  </span>
                </span>
              </span>
              <span className="shrink-0 text-sm font-semibold text-sky-300">
                View on map ›
              </span>
            </a>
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
