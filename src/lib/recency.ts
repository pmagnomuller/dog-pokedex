/** How long after being caught a dog is still considered "new". */
export const RECENT_WINDOW_MS = 24 * 60 * 60 * 1000;

/**
 * Whether a card was caught recently enough to still deserve a "NEW" flag.
 * Pure + deterministic: pass `now` explicitly in tests.
 */
export function isRecentlyCaught(
  createdAt: number,
  now: number = Date.now(),
  windowMs: number = RECENT_WINDOW_MS,
): boolean {
  if (!Number.isFinite(createdAt)) return false;
  const age = now - createdAt;
  return age >= 0 && age < windowMs;
}
