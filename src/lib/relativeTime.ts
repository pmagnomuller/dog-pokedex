const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * Human-friendly relative time for when a dog was caught.
 * Uses calendar-day boundaries for "Today"/"Yesterday" so a catch late
 * last night still reads as "Yesterday" the next morning.
 */
export function relativeTime(fromMs: number, nowMs: number = Date.now()): string {
  if (!Number.isFinite(fromMs)) return "";
  const diff = nowMs - fromMs;

  if (diff < 0) return "Just now";
  if (diff < MINUTE) return "Just now";
  if (diff < HOUR) {
    const m = Math.floor(diff / MINUTE);
    return `${m} minute${m === 1 ? "" : "s"} ago`;
  }

  const startOfDay = (ms: number) => {
    const d = new Date(ms);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };
  const dayGap = Math.round((startOfDay(nowMs) - startOfDay(fromMs)) / DAY);

  if (dayGap <= 0) {
    const h = Math.floor(diff / HOUR);
    return `${h} hour${h === 1 ? "" : "s"} ago`;
  }
  if (dayGap === 1) return "Yesterday";
  if (dayGap < 7) return `${dayGap} days ago`;
  if (dayGap < 30) {
    const w = Math.floor(dayGap / 7);
    return `${w} week${w === 1 ? "" : "s"} ago`;
  }
  if (dayGap < 365) {
    const mo = Math.floor(dayGap / 30);
    return `${mo} month${mo === 1 ? "" : "s"} ago`;
  }
  const y = Math.floor(dayGap / 365);
  return `${y} year${y === 1 ? "" : "s"} ago`;
}
