import type { CalendarEntry } from "./calendar";
import type { Activity } from "./profile";

/**
 * The calendar entries that count towards a month's summary.
 *
 * - A slot counts in the month of its calendar row, so an evening slot after
 *   midnight counts on the day it was recorded under.
 * - Slots whose activity has been removed from the profile are left out.
 */
export function entriesInMonth(
  entries: CalendarEntry[],
  activities: Activity[],
  year: number,
  month: number,
) {
  const prefix = `${year}-${String(month).padStart(2, "0")}-`;
  const known = new Set(activities.map((a) => a.id));
  return entries.filter(
    (entry) =>
      typeof entry.date === "string" &&
      entry.date.startsWith(prefix) &&
      known.has(entry.activityId),
  );
}
