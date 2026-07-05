"use client";

import { z } from "zod";
import { getAllCards, putCards } from "./storage";
import {
  AGE_STAGES,
  DOG_TYPES,
  RARITIES,
  SIZES,
  type DogCard,
} from "./types";

const BACKUP_APP = "doggydex";
const BACKUP_VERSION = 1;

const statsSchema = z.object({
  cuteness: z.number(),
  energy: z.number(),
  friendliness: z.number(),
  stamina: z.number(),
  fluffiness: z.number(),
  intelligence: z.number(),
});

const geoSchema = z
  .object({ lat: z.number(), lng: z.number() })
  .nullable()
  .default(null);

const cardSchema = z.object({
  id: z.string().min(1),
  dexNumber: z.number(),
  createdAt: z.number(),
  imageDataUrl: z.string(),
  signature: z.string().default(""),
  location: geoSchema,
  nickname: z.string().default(""),
  notes: z.string().default(""),
  isDog: z.boolean().default(true),
  name: z.string(),
  species: z.string(),
  breedConfidence: z.number().default(0),
  alsoMightBe: z.array(z.string()).default([]),
  types: z.array(z.enum(DOG_TYPES)).default([]),
  rarity: z.enum(RARITIES),
  stats: statsSchema,
  flavorText: z.string().default(""),
  characteristics: z.array(z.string()).default([]),
  size: z.enum(SIZES),
  coat: z.string().default(""),
  estimatedAgeStage: z.enum(AGE_STAGES),
  source: z.enum(["ai", "demo"]).optional(),
});

const backupSchema = z.object({
  app: z.literal(BACKUP_APP),
  version: z.number(),
  exportedAt: z.number().optional(),
  cards: z.array(cardSchema),
});

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Download the whole dex as a JSON backup file. */
export async function exportDex(): Promise<number> {
  const cards = await getAllCards();
  const payload = {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: Date.now(),
    cards,
  };
  const blob = new Blob([JSON.stringify(payload)], {
    type: "application/json",
  });
  const stamp = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `doggydex-backup-${stamp}.json`);
  return cards.length;
}

export interface ImportResult {
  added: number;
  skipped: number;
  total: number;
}

/**
 * Restore cards from a backup file, merging into the existing dex.
 * Cards whose id already exists are skipped; new cards get a fresh
 * dex number if their original one is already taken.
 */
export async function importDex(file: File): Promise<ImportResult> {
  let raw: unknown;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    throw new Error("That file isn't valid JSON.");
  }

  const parsed = backupSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error("This doesn't look like a Doggydex backup.");
  }

  const incoming = parsed.data.cards as DogCard[];
  const existing = await getAllCards();
  const existingIds = new Set(existing.map((c) => c.id));
  const usedDexNumbers = new Set(existing.map((c) => c.dexNumber));
  let nextDex = existing.reduce((max, c) => Math.max(max, c.dexNumber), 0);

  const toAdd: DogCard[] = [];
  let skipped = 0;

  for (const card of incoming) {
    if (existingIds.has(card.id)) {
      skipped++;
      continue;
    }
    let dexNumber = card.dexNumber;
    if (usedDexNumbers.has(dexNumber) || dexNumber < 1) {
      dexNumber = ++nextDex;
    }
    usedDexNumbers.add(dexNumber);
    existingIds.add(card.id);
    toAdd.push({ ...card, dexNumber });
  }

  await putCards(toAdd);

  return { added: toAdd.length, skipped, total: incoming.length };
}
