/** Collection-size milestones that trigger a celebration toast. */
export const MILESTONES = [1, 5, 10, 25, 50, 100, 250, 500] as const;

export type Milestone = (typeof MILESTONES)[number];

/**
 * Returns the highest milestone crossed when the collection grows from `prev`
 * to `next` cards, or `null` if no new milestone was reached (e.g. a card was
 * edited or released). Pure.
 */
export function milestoneReached(prev: number, next: number): Milestone | null {
  if (next <= prev) return null;
  let hit: Milestone | null = null;
  for (const m of MILESTONES) {
    if (m > prev && m <= next) hit = m;
  }
  return hit;
}

/** A short, upbeat celebration message for a reached milestone. Pure. */
export function milestoneMessage(m: number): string {
  switch (m) {
    case 1:
      return "First dog caught — welcome to your Doggydex!";
    case 5:
      return "5 dogs collected. The pack is growing!";
    case 10:
      return "10 dogs! You're a certified good-boy spotter.";
    case 25:
      return "25 dogs collected — serious dedication.";
    case 50:
      return "50 dogs! Halfway to legendary status.";
    case 100:
      return "100 dogs! Master collector unlocked.";
    case 250:
      return "250 dogs?! The Doggydex bows to you.";
    case 500:
      return "500 dogs. You are the ultimate Dogmaster.";
    default:
      return `${m} dogs collected!`;
  }
}
