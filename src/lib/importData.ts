import {
  AGE_STAGES,
  DOG_TYPES,
  RARITIES,
  SIZES,
  type AgeStage,
  type DogCard,
  type DogStats,
  type DogType,
  type Rarity,
  type Size,
} from "./types";

/** Envelope tag written by the JSON backup export. */
export const IMPORT_FORMAT = "doggydex-collection";

const STAT_KEYS: (keyof DogStats)[] = [
  "cuteness",
  "energy",
  "friendliness",
  "stamina",
  "fluffiness",
  "intelligence",
];

/** Thrown when the supplied file is not a valid Doggydex backup. */
export class ImportError extends Error {}

type Json = Record<string, unknown>;

function isObject(v: unknown): v is Json {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function num(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

function clampStat(v: unknown): number {
  const n = num(v, 0);
  return Math.max(0, Math.min(100, Math.round(n)));
}

function normalizeStats(raw: unknown): DogStats {
  const src = isObject(raw) ? raw : {};
  const out = {} as DogStats;
  for (const k of STAT_KEYS) out[k] = clampStat(src[k]);
  return out;
}

function normalizeTypes(raw: unknown): DogType[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<DogType>();
  for (const t of raw) {
    if (typeof t === "string" && (DOG_TYPES as readonly string[]).includes(t)) {
      seen.add(t as DogType);
    }
  }
  return [...seen];
}

function oneOf<T extends string>(
  raw: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return typeof raw === "string" && (allowed as readonly string[]).includes(raw)
    ? (raw as T)
    : fallback;
}

/**
 * Coerce one raw record into a valid DogCard, or return null if it is missing
 * the essential fields that make a card meaningful.
 */
function normalizeCard(raw: unknown): DogCard | null {
  if (!isObject(raw)) return null;

  const id = str(raw.id).trim();
  const species = str(raw.species).trim();
  const imageDataUrl = str(raw.imageDataUrl).trim();
  // A card without an id, a breed, or an image is not usable.
  if (!id || !species || !imageDataUrl) return null;

  const location =
    isObject(raw.location) &&
    typeof raw.location.lat === "number" &&
    typeof raw.location.lng === "number"
      ? { lat: raw.location.lat, lng: raw.location.lng }
      : null;

  return {
    id,
    dexNumber: Math.max(1, Math.round(num(raw.dexNumber, 1))),
    createdAt: num(raw.createdAt, Date.now()),
    imageDataUrl,
    signature: str(raw.signature),
    location,
    nickname: str(raw.nickname),
    notes: str(raw.notes),
    isDog: raw.isDog !== false,
    name: str(raw.name) || species,
    species,
    breedConfidence: num(raw.breedConfidence, 0),
    alsoMightBe: Array.isArray(raw.alsoMightBe)
      ? raw.alsoMightBe.filter((x): x is string => typeof x === "string")
      : [],
    types: normalizeTypes(raw.types),
    rarity: oneOf<Rarity>(raw.rarity, RARITIES, "Common"),
    stats: normalizeStats(raw.stats),
    flavorText: str(raw.flavorText),
    characteristics: Array.isArray(raw.characteristics)
      ? raw.characteristics.filter((x): x is string => typeof x === "string")
      : [],
    size: oneOf<Size>(raw.size, SIZES, "Medium"),
    coat: str(raw.coat),
    estimatedAgeStage: oneOf<AgeStage>(raw.estimatedAgeStage, AGE_STAGES, "Adult"),
    source: raw.source === "ai" || raw.source === "demo" ? raw.source : undefined,
  };
}

export interface ParsedImport {
  cards: DogCard[];
  /** Cards present in the file that were too malformed to import. */
  skipped: number;
}

/**
 * Parse the text of a backup file into validated cards. Accepts either the
 * `{ format, cards[] }` envelope produced by the JSON export or a bare array
 * of cards. Throws {@link ImportError} with a user-friendly message.
 */
export function parseCollectionImport(text: string): ParsedImport {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ImportError("That file isn't valid JSON.");
  }

  let rawCards: unknown;
  if (Array.isArray(data)) {
    rawCards = data;
  } else if (isObject(data)) {
    const format = data.format;
    if (typeof format === "string" && format !== IMPORT_FORMAT) {
      throw new ImportError("That JSON file isn't a Doggydex backup.");
    }
    rawCards = data.cards;
  } else {
    throw new ImportError("That file doesn't look like a Doggydex backup.");
  }

  if (!Array.isArray(rawCards)) {
    throw new ImportError("The backup file has no cards to import.");
  }

  const cards: DogCard[] = [];
  let skipped = 0;
  for (const raw of rawCards) {
    const card = normalizeCard(raw);
    if (card) cards.push(card);
    else skipped += 1;
  }

  if (cards.length === 0) {
    throw new ImportError("No valid dog cards were found in that file.");
  }

  return { cards, skipped };
}

export interface MergePlan {
  /** Cards to persist (new cards get freshly assigned dex numbers). */
  toSave: DogCard[];
  /** Count of genuinely new cards. */
  added: number;
  /** Count of incoming cards that already exist (same id) and were left alone. */
  duplicates: number;
}

/**
 * Merge an imported set into the existing collection. Cards already present
 * (by id) are treated as duplicates and skipped, so re-importing the same
 * backup is idempotent. New cards receive sequential dex numbers appended
 * after the current maximum to avoid clashing with existing labels.
 */
export function planMerge(existing: DogCard[], incoming: DogCard[]): MergePlan {
  const existingIds = new Set(existing.map((c) => c.id));
  let nextDex = existing.reduce((max, c) => Math.max(max, c.dexNumber), 0);

  const toSave: DogCard[] = [];
  let duplicates = 0;

  // Preserve original catch order so dex numbers stay chronological.
  const fresh = incoming
    .filter((c) => {
      if (existingIds.has(c.id)) {
        duplicates += 1;
        return false;
      }
      return true;
    })
    .sort((a, b) => a.createdAt - b.createdAt);

  for (const card of fresh) {
    nextDex += 1;
    toSave.push({ ...card, dexNumber: nextDex });
  }

  return { toSave, added: toSave.length, duplicates };
}
