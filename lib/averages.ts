import { slotLength, type CalendarEntry } from "./calendar";
import { entriesInMonth } from "./monthEntries";
import type { Activity } from "./profile";

export type AverageRow = {
  activityId: string;
  name: string;
  /** Total minutes in the month. */
  totalMinutes: number;
  /** Average minutes per week, rounded to the nearest minute. */
  minutesPerWeek: number;
  /** Different calendar days with at least one slot. */
  days: number;
  /** Different Monday–Sunday weeks with at least one slot (cut at the month's edges). */
  weeks: number;
};

export const daysInMonth = (year: number, month: number) =>
  new Date(year, month, 0).getDate();

/** Weeks in a month as days ÷ 7, e.g. 30 days → 4.29. Always the whole month. */
export const weeksInMonth = (year: number, month: number) => daysInMonth(year, month) / 7;

/** The Monday of the week containing a local "YYYY-MM-DD" date, as a key. */
function weekKey(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const day = new Date(y, m - 1, d);
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return `${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`;
}

/**
 * Average activity time for a month: only activities used that month, most
 * time first (equal times alphabetical).
 */
export function averageActivityTime(
  entries: CalendarEntry[],
  activities: Activity[],
  year: number,
  month: number,
): AverageRow[] {
  const names = new Map(activities.map((a) => [a.id, a.name]));
  const stats = new Map<string, { total: number; days: Set<string>; weeks: Set<string> }>();

  for (const entry of entriesInMonth(entries, activities, year, month)) {
    let s = stats.get(entry.activityId);
    if (!s) {
      s = { total: 0, days: new Set(), weeks: new Set() };
      stats.set(entry.activityId, s);
    }
    s.total += slotLength(entry);
    s.days.add(entry.date);
    s.weeks.add(weekKey(entry.date));
  }

  const weeks = weeksInMonth(year, month);
  return [...stats.entries()]
    .map(([activityId, s]) => ({
      activityId,
      name: names.get(activityId) ?? "",
      totalMinutes: s.total,
      minutesPerWeek: Math.round(s.total / weeks),
      days: s.days.size,
      weeks: s.weeks.size,
    }))
    .sort(
      (a, b) =>
        b.totalMinutes - a.totalMinutes ||
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
    );
}
