"use client";

import type { DogCard } from "./types";

const DB_NAME = "doggydex";
const DB_VERSION = 1;
const STORE = "cards";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt");
        store.createIndex("dexNumber", "dexNumber");
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDB().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(STORE, mode);
        const request = fn(transaction.objectStore(STORE));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        transaction.oncomplete = () => db.close();
      }),
  );
}

export async function getAllCards(): Promise<DogCard[]> {
  const cards = await tx<DogCard[]>("readonly", (s) => s.getAll());
  return cards.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getCard(id: string): Promise<DogCard | undefined> {
  return tx<DogCard | undefined>("readonly", (s) => s.get(id));
}

export async function putCard(card: DogCard): Promise<void> {
  await tx("readwrite", (s) => s.put(card));
}

export async function deleteCard(id: string): Promise<void> {
  await tx("readwrite", (s) => s.delete(id));
}

export async function setFavorite(
  id: string,
  favorite: boolean,
): Promise<void> {
  const card = await getCard(id);
  if (!card) return;
  await putCard({ ...card, favorite });
}

export async function nextDexNumber(): Promise<number> {
  const cards = await getAllCards();
  return cards.reduce((max, c) => Math.max(max, c.dexNumber), 0) + 1;
}

export async function clearAllCards(): Promise<void> {
  await tx("readwrite", (s) => s.clear());
}
