const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const YEAR = 365 * DAY;

/**
 * Short, compact relative-time label for how long ago a dog was caught.
 * Designed for tight UI spots (e.g. catalog tiles): "now", "5m", "2h", "3d", "2w", "1y".
 */
export function shortRelativeTime(createdAt: number, now: number = Date.now()): string {
  const diff = now - createdAt;
  if (!Number.isFinite(diff) || diff < 0) return "now";
  if (diff < MINUTE) return "now";
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}m`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h`;
  if (diff < WEEK) return `${Math.floor(diff / DAY)}d`;
  if (diff < YEAR) return `${Math.floor(diff / WEEK)}w`;
  return `${Math.floor(diff / YEAR)}y`;
}
