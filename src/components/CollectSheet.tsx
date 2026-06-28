"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getCurrentLocation } from "@/lib/geo";
import { compressImage, hashDistance, perceptualHash } from "@/lib/image";
import { getAllCards, nextDexNumber, putCard } from "@/lib/storage";
import type { DogCard, DogIdentity, GeoPoint } from "@/lib/types";
import { DogCardView } from "./DogCardView";

type Stage = "scanning" | "reveal" | "notdog" | "error";

const MATCH_THRESHOLD = 8;

export function CollectSheet({
  file,
  onClose,
  onSaved,
}: {
  file: File;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [stage, setStage] = useState<Stage>("scanning");
  const [preview, setPreview] = useState<DogCard | null>(null);
  const [mode, setMode] = useState<string>("");
  const [nickname, setNickname] = useState("");
  const [notes, setNotes] = useState("");
  const [match, setMatch] = useState<DogCard | null>(null);
  const [saving, setSaving] = useState(false);
  const [tagLocation, setTagLocation] = useState(true);
  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [locStatus, setLocStatus] = useState<
    "idle" | "locating" | "done" | "failed"
  >("idle");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    (async () => {
      try {
        const imageDataUrl = await compressImage(file);
        const signature = await perceptualHash(imageDataUrl);

        const res = await fetch("/api/identify", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ image: imageDataUrl }),
        });
        if (!res.ok) throw new Error(`identify ${res.status}`);
        const data: { identity: DogIdentity; mode: string } = await res.json();
        setMode(data.mode);

        const existing = await getAllCards();
        const similar = existing
          .map((c) => ({ c, d: hashDistance(signature, c.signature) }))
          .filter((x) => x.d <= MATCH_THRESHOLD)
          .sort((a, b) => a.d - b.d)[0];
        if (similar) setMatch(similar.c);

        const dexNumber = await nextDexNumber();
        const card: DogCard = {
          ...data.identity,
          id:
            globalThis.crypto?.randomUUID?.() ??
            `${Date.now()}-${Math.random()}`,
          dexNumber,
          createdAt: Date.now(),
          imageDataUrl,
          signature,
          location: null,
          nickname: "",
          notes: "",
        };
        setPreview(card);
        setStage(data.identity.isDog ? "reveal" : "notdog");

        // Opportunistically record where this dog was met. The toggle defaults
        // on; failures (denied/unavailable) are silent and never block saving.
        setLocStatus("locating");
        const loc = await getCurrentLocation();
        setLocation(loc);
        setLocStatus(loc ? "done" : "failed");
      } catch (e) {
        console.error(e);
        setStage("error");
      }
    })();
  }, [file]);

  function toggleLocation() {
    const next = !tagLocation;
    setTagLocation(next);
    if (!next) {
      setLocation(null);
      setLocStatus("idle");
      return;
    }
    setLocStatus("locating");
    getCurrentLocation().then((loc) => {
      setLocation(loc);
      setLocStatus(loc ? "done" : "failed");
    });
  }

  async function handleSave() {
    if (!preview || saving) return;
    setSaving(true);
    await putCard({
      ...preview,
      nickname: nickname.trim(),
      notes: notes.trim(),
      location: tagLocation ? location : null,
    });
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/70 backdrop-blur-sm">
      <div className="mx-auto flex h-full w-full max-w-lg flex-col">
        <div className="flex items-center justify-between p-4">
          <span className="text-sm font-semibold text-white/70">
            {stage === "scanning" ? "Scanning…" : "New encounter"}
          </span>
          <button
            onClick={onClose}
            className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white/80 active:scale-95"
          >
            Close
          </button>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-32">
          {stage === "scanning" && <ScanningView file={file} />}

          {stage === "error" && (
            <div className="mt-20 text-center text-white/80">
              <p className="text-5xl">😵‍💫</p>
              <p className="mt-4 font-semibold">Something went wrong scanning.</p>
              <button
                onClick={onClose}
                className="mt-6 rounded-full bg-white/15 px-5 py-2 font-medium"
              >
                Try again
              </button>
            </div>
          )}

          {(stage === "reveal" || stage === "notdog") && preview && (
            <div className="animate-pop space-y-4">
              {mode.includes("demo") && (
                <p className="rounded-xl bg-amber-500/15 px-3 py-2 text-center text-xs text-amber-200">
                  Demo mode — add an AI Gateway key for real breed recognition.
                </p>
              )}
              {stage === "notdog" && (
                <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-center text-sm text-rose-200">
                  Hmm, I&apos;m not sure that&apos;s a dog — but you can collect
                  it anyway as a mystery find.
                </p>
              )}
              {match && (
                <p className="rounded-xl bg-sky-500/15 px-3 py-2 text-center text-sm text-sky-200">
                  👀 This looks a lot like{" "}
                  <strong>{match.nickname || match.name}</strong> you already
                  caught — might be the same dog!
                </p>
              )}

              <DogCardView card={preview} />

              <div className="space-y-3 rounded-2xl bg-white/5 p-4">
                <label className="block">
                  <span className="text-xs font-medium uppercase tracking-wide text-white/50">
                    Give it a nickname (optional)
                  </span>
                  <input
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder={preview.name}
                    maxLength={40}
                    className="mt-1 w-full rounded-xl bg-white/10 px-3 py-2 text-white placeholder:text-white/30 outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium uppercase tracking-wide text-white/50">
                    Notes (where you met, etc.)
                  </span>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    maxLength={280}
                    className="mt-1 w-full resize-none rounded-xl bg-white/10 px-3 py-2 text-white placeholder:text-white/30 outline-none focus:ring-2 focus:ring-sky-400"
                    placeholder="Met by the park fountain…"
                  />
                </label>

                <button
                  type="button"
                  onClick={toggleLocation}
                  className="flex w-full items-center justify-between gap-3 rounded-xl bg-white/10 px-3 py-2.5 text-left active:scale-[0.99]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="text-base leading-none">📍</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-white/85">
                        Tag where you met them
                      </span>
                      <span className="block truncate text-xs text-white/45">
                        {locStatus === "locating"
                          ? "Getting your location…"
                          : tagLocation && locStatus === "done"
                            ? "Location attached ✓"
                            : tagLocation && locStatus === "failed"
                              ? "Couldn't get location"
                              : "Save the spot on the map"}
                      </span>
                    </span>
                  </span>
                  <span
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                      tagLocation ? "bg-sky-500" : "bg-white/20"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                        tagLocation ? "left-[22px]" : "left-0.5"
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {(stage === "reveal" || stage === "notdog") && preview && (
          <div className="fixed inset-x-0 bottom-0 mx-auto max-w-lg p-4">
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 py-4 text-lg font-extrabold text-white shadow-lg shadow-red-900/40 active:scale-[0.98] disabled:opacity-60"
            >
              {saving ? "Saving…" : "Add to Doggydex"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ScanningView({ file }: { file: File }) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);

  return (
    <div className="mt-6 flex flex-col items-center">
      <div className="relative aspect-[4/3] w-full max-w-sm overflow-hidden rounded-3xl ring-1 ring-white/15">
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="scanning" className="h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-sky-400/5" />
        <div
          className="animate-scan absolute inset-x-0 h-1 bg-sky-300 shadow-[0_0_20px_4px_rgba(125,211,252,0.8)]"
          style={{ top: "6%" }}
        />
      </div>
      <p className="mt-6 animate-float text-lg font-semibold text-white">
        Reading the doggo…
      </p>
      <p className="mt-1 text-sm text-white/50">
        Identifying breed, types &amp; stats
      </p>
    </div>
  );
}
