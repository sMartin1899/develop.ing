import { slotLength, type CalendarEntry } from "./calendar";
import type { Activity } from "./profile";

export type RankingRow = {
  activityId: string;
  name: string;
  /** This month's position, 1 = most time. */
  position: number;
  /** Total minutes recorded this month. */
  minutes: number;
  /**
   * Places gained (positive) or lost (negative) since last month.
   * 0 means no change.
   */
  change: number;
};

/** The month before, e.g. January 2027 → December 2026. */
export function previousMonth(year: number, month: number) {
  return month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
}

/** Minutes per activity in one month, only for activities in `activities`. */
function minutesByActivity(
  entries: CalendarEntry[],
  activities: Activity[],
  year: number,
  month: number,
) {
  const prefix = `${year}-${String(month).padStart(2, "0")}-`;
  const known = new Set(activities.map((a) => a.id));
  const totals = new Map<string, number>();
  for (const entry of entries) {
    // A slot counts in the month of its calendar row, so an evening slot
    // after midnight counts on the day it was recorded under.
    if (typeof entry.date !== "string" || !entry.date.startsWith(prefix)) continue;
    // Activities removed from the profile are left out.
    if (!known.has(entry.activityId)) continue;
    totals.set(entry.activityId, (totals.get(entry.activityId) ?? 0) + slotLength(entry));
  }
  return totals;
}

/**
 * Activities used in the month, most time first; equal times alphabetical.
 * Returns their ids in order.
 */
function orderByTime(totals: Map<string, number>, nameOf: (id: string) => string) {
  return [...totals.keys()].sort(
    (a, b) =>
      totals.get(b)! - totals.get(a)! ||
      nameOf(a).localeCompare(nameOf(b), undefined, { sensitivity: "base" }),
  );
}

/**
 * The Activity ranking for a month.
 *
 * - Activities used this month come first, most time first (equal times in
 *   alphabetical order, each with its own position).
 * - Activities not used this month but used last month come next, in the order
 *   they ranked last month. Their positions continue from the bottom of the
 *   used ones, so the one that ranked highest last month has lost the most.
 * - Activities used in neither month aren't shown.
 * - Change compares with last month's position. An activity that wasn't used
 *   last month counts as having been just below last month's last place.
 */
export function rankActivities(
  entries: CalendarEntry[],
  activities: Activity[],
  year: number,
  month: number,
): RankingRow[] {
  const names = new Map(activities.map((a) => [a.id, a.name]));
  const nameOf = (id: string) => names.get(id) ?? "";

  const thisMonth = minutesByActivity(entries, activities, year, month);
  const prev = previousMonth(year, month);
  const lastMonth = minutesByActivity(entries, activities, prev.year, prev.month);

  const lastOrder = orderByTime(lastMonth, nameOf);
  const lastPosition = new Map(lastOrder.map((id, i) => [id, i + 1]));
  const belowLastPlace = lastOrder.length + 1;

  const used = orderByTime(thisMonth, nameOf);
  const dropped = lastOrder.filter((id) => !thisMonth.has(id));

  return [...used, ...dropped].map((activityId, i) => {
    const position = i + 1;
    return {
      activityId,
      name: nameOf(activityId),
      position,
      minutes: thisMonth.get(activityId) ?? 0,
      change: (lastPosition.get(activityId) ?? belowLastPlace) - position,
    };
  });
}
