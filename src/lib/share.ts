"use client";

import { dataUrlToFile, renderCardImage } from "./cardImage";
import { dexLabel } from "./theme";
import type { DogCard } from "./types";

function triggerDownload(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export type ShareResult = "shared" | "downloaded" | "copied" | "cancelled";

/** Share a single card as an image (native share sheet → download fallback). */
export async function shareCard(card: DogCard): Promise<ShareResult> {
  const dataUrl = await renderCardImage(card);
  const filename = `doggydex-${dexLabel(card.dexNumber).replace("#", "")}-${slug(
    card.nickname || card.name,
  )}.png`;

  const text = `${card.nickname || card.name} — ${card.species} (${card.rarity}). Caught in my Doggydex! 🐾`;

  try {
    const file = await dataUrlToFile(dataUrl, filename);
    const nav = navigator as Navigator & {
      canShare?: (data?: ShareData) => boolean;
    };
    if (nav.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: card.name, text });
      return "shared";
    }
  } catch (err) {
    if ((err as Error)?.name === "AbortError") return "cancelled";
  }

  triggerDownload(dataUrl, filename);
  return "downloaded";
}

export async function downloadCard(card: DogCard): Promise<void> {
  const dataUrl = await renderCardImage(card);
  triggerDownload(
    dataUrl,
    `doggydex-${slug(card.nickname || card.name)}.png`,
  );
}

/** Share a text summary of the whole collection. */
export async function shareCollection(cards: DogCard[]): Promise<ShareResult> {
  const top = [...cards]
    .sort((a, b) => b.stats.cuteness - a.stats.cuteness)
    .slice(0, 5)
    .map((c) => `• ${c.nickname || c.name} (${c.species})`)
    .join("\n");

  const text = `🐾 My Doggydex: ${cards.length} dog${
    cards.length === 1 ? "" : "s"
  } collected!\n\nStar pups:\n${top}\n\nGotta pet 'em all.`;

  try {
    if (navigator.share) {
      await navigator.share({ title: "My Doggydex", text });
      return "shared";
    }
  } catch (err) {
    if ((err as Error)?.name === "AbortError") return "cancelled";
  }

  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "cancelled";
  }
}

function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}
