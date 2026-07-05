# 🐾 Doggydex — *Gotta pet 'em all*

A Pokédex, but for the dogs you meet on the street. See a good boy or girl on a
walk? Snap a photo, and Doggydex identifies the breed and turns it into a
collectible, Pokémon-style trading card — complete with types, rarity, stats and
flavor text. Build your catalog and share it with friends.

This repo is **iteration 1**: the Pokédex itself. Everything is stored on your
device, so it works instantly with no account.

## Features

- 📸 **Scan a dog** — take a photo (or pick one) and get an instant card.
- 🧠 **AI breed recognition** — a vision model identifies the breed and invents a
  warm, collectible persona. Falls back to a fun offline "demo mode" if no key.
- 🗂️ **Your Doggydex** — a searchable, filterable catalog of every dog you've met,
  with dex numbers, breeds, types, rarity and stats.
- ✨ **Trading cards** — holographic foil on Legendary/Mythic finds.
- 🔗 **Share** — share an individual card as an image, or your whole collection.
- 🔀 **Sort** — order your catalog by newest, oldest, dex number, rarity or cuteness.
- 💾 **Back up & restore** — export your whole dex to a JSON file and restore it on
  another browser or device. Restores merge safely (existing dogs are skipped and
  clashing dex numbers are reassigned), so your on-device collection is never lost.
- 📱 **Installable PWA** — add it to your phone's home screen.
- 🐕 **Same-dog hint** — each photo gets a perceptual hash, and the app flags when
  a new scan looks like a dog you already caught (groundwork for full same-dog
  recognition in a later iteration).

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- [Vercel AI SDK](https://sdk.vercel.ai/) (`generateText` + `Output.object`) via
  the Vercel AI Gateway, using `google/gemini-3.5-flash` for vision
- On-device storage with IndexedDB (no backend, fully offline-capable)

## Getting started

```bash
pnpm install
pnpm dev
```

Open the printed URL (e.g. http://localhost:3000). The app works out of the box
in **demo mode**.

### Enable real breed recognition (optional)

```bash
cp .env.example .env.local
# add your AI Gateway key to AI_GATEWAY_API_KEY
```

Get a key from the [Vercel dashboard](https://vercel.com/dashboard) → AI Gateway.
On Vercel deployments this is handled automatically via OIDC.

## Scripts

| Command       | Description                  |
| ------------- | ---------------------------- |
| `pnpm dev`    | Start the dev server         |
| `pnpm build`  | Production build             |
| `pnpm start`  | Run the production build     |
| `pnpm lint`   | Lint                         |

## How it works

1. The photo is downscaled/compressed in the browser (`src/lib/image.ts`).
2. It's sent to `POST /api/identify` (`src/app/api/identify/route.ts`), which asks
   a vision model for a structured `DogIdentity` (breed, types, rarity, stats,
   flavor text…). No API key → a deterministic demo card is generated instead.
3. The result is saved as a `DogCard` in IndexedDB (`src/lib/storage.ts`) and
   shown in your catalog.

## Roadmap (next iterations)

- 👥 Friends & shared, cross-device collections (needs a backend)
- 🐶 Robust **same-dog identification** (embeddings, not just average hashing)
- 🗺️ Map of where you met each dog
- 🏆 Achievements, streaks, and trading
