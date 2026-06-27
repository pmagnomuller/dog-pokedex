"use client";

import { dexLabel, RARITY_META, TYPE_META } from "./theme";
import { STAT_LABELS, type DogCard, type DogStats } from "./types";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Tailwind-ish color resolution for type pills (canvas needs real hex).
const TYPE_HEX: Record<string, string> = {
  Fluff: "#ec4899", Guard: "#475569", Speed: "#eab308", Toy: "#fb7185",
  Work: "#d97706", Scent: "#9333ea", Water: "#0ea5e9", Herd: "#059669",
  Sport: "#f97316", Brave: "#dc2626", Gentle: "#14b8a6", Goof: "#84cc16",
  Ancient: "#57534e", Mythic: "#c026d3",
};

/** Render a collectible card to a PNG data URL. */
export async function renderCardImage(card: DogCard): Promise<string> {
  const W = 750;
  const H = 1080;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const rarity = RARITY_META[card.rarity];

  // Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0b1020");
  bg.addColorStop(1, "#241140");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Card frame
  const pad = 28;
  roundRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 36);
  const frame = ctx.createLinearGradient(0, 0, 0, H);
  frame.addColorStop(0, "#171f3d");
  frame.addColorStop(1, "#0e1430");
  ctx.fillStyle = frame;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = rarity.color;
  ctx.shadowColor = rarity.glow;
  ctx.shadowBlur = 30;
  ctx.stroke();
  ctx.shadowBlur = 0;

  const inner = pad + 24;
  const innerW = W - inner * 2;

  // Header
  ctx.fillStyle = "#f5f7ff";
  ctx.font = "700 30px system-ui, sans-serif";
  ctx.textBaseline = "top";
  ctx.fillText(dexLabel(card.dexNumber), inner, inner);

  ctx.textAlign = "right";
  ctx.fillStyle = rarity.color;
  ctx.font = "800 26px system-ui, sans-serif";
  ctx.fillText(card.rarity.toUpperCase(), W - inner, inner + 2);
  ctx.textAlign = "left";

  // Photo
  const photoY = inner + 52;
  const photoH = 430;
  roundRect(ctx, inner, photoY, innerW, photoH, 24);
  ctx.save();
  ctx.clip();
  try {
    const img = await loadImage(card.imageDataUrl);
    const ratio = Math.max(innerW / img.width, photoH / img.height);
    const dw = img.width * ratio;
    const dh = img.height * ratio;
    ctx.drawImage(img, inner + (innerW - dw) / 2, photoY + (photoH - dh) / 2, dw, dh);
  } catch {
    ctx.fillStyle = "#1f2747";
    ctx.fillRect(inner, photoY, innerW, photoH);
  }
  ctx.restore();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  roundRect(ctx, inner, photoY, innerW, photoH, 24);
  ctx.stroke();

  // Name + breed
  let y = photoY + photoH + 26;
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 40px system-ui, sans-serif";
  ctx.fillText(truncate(ctx, card.name, innerW), inner, y);
  y += 50;
  ctx.fillStyle = "#aab3d6";
  ctx.font = "500 24px system-ui, sans-serif";
  ctx.fillText(
    truncate(ctx, `${card.species} · ${card.size}`, innerW),
    inner,
    y,
  );
  y += 44;

  // Type pills
  let tx = inner;
  ctx.font = "700 22px system-ui, sans-serif";
  for (const t of card.types) {
    const label = `${TYPE_META[t]?.emoji ?? ""} ${t}`.trim();
    const tw = ctx.measureText(label).width + 36;
    roundRect(ctx, tx, y, tw, 40, 20);
    ctx.fillStyle = TYPE_HEX[t] ?? "#475569";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, tx + 18, y + 8);
    tx += tw + 12;
  }
  y += 64;

  // Stats
  const stats = card.stats;
  const keys = Object.keys(stats) as (keyof DogStats)[];
  const colW = innerW / 2 - 16;
  const rowH = 56;
  keys.forEach((k, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const sx = inner + col * (colW + 32);
    const sy = y + row * rowH;
    ctx.fillStyle = "#aab3d6";
    ctx.font = "600 18px system-ui, sans-serif";
    ctx.fillText(STAT_LABELS[k], sx, sy);
    const barY = sy + 26;
    roundRect(ctx, sx, barY, colW, 12, 6);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fill();
    roundRect(ctx, sx, barY, (colW * stats[k]) / 100, 12, 6);
    ctx.fillStyle = rarity.color;
    ctx.fill();
  });
  y += rowH * 3 + 14;

  // Flavor text
  ctx.fillStyle = "#cdd4f0";
  ctx.font = "400 21px system-ui, sans-serif";
  y = wrapText(ctx, `“${card.flavorText}”`, inner, y, innerW, 28);

  // Footer
  ctx.fillStyle = "#7c84ad";
  ctx.font = "700 20px system-ui, sans-serif";
  ctx.fillText("DOGGYDEX", inner, H - pad - 44);

  return canvas.toDataURL("image/png");
}

function truncate(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
  return t + "…";
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lineH: number,
): number {
  const words = text.split(" ");
  let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y);
      line = w;
      y += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y);
  return y + lineH;
}

/** Convert a data URL to a File for the Web Share API. */
export async function dataUrlToFile(
  dataUrl: string,
  filename: string,
): Promise<File> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], filename, { type: blob.type });
}
