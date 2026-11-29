"use client";

import type { StoredItem } from "./storage";
import { useStoredList } from "./useStoredList";

/** Saved under "developing:calendar". One item per filled time slot. */
export const CALENDAR_COLLECTION = "calendar";

export type CalendarEntry = StoredItem & {
  /** The calendar row (day) the slot is in, as local "YYYY-MM-DD". */
  date: string;
  /**
   * The slot's hour, counted from midnight of `date`. Evening slots after
   * midnight are 24–26 (12 AM–2 AM), because they belong to that day's evening.
   */
  hour: number;
  /** An activity id from the profile's regular or goal activities. */
  activityId: string;
};

/** Local "YYYY-MM-DD" for a date (not UTC, so the day never shifts). */
export function toDateKey(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The calendar entries, plus a lookup and a save for one slot. */
export function useCalendarEntries() {
  const { items, ready, add, update } = useStoredList<CalendarEntry>(CALENDAR_COLLECTION);

  const entryFor = (date: string, hour: number) =>
    items.find((e) => e.date === date && e.hour === hour) ?? null;

  /** Sets the slot's activity, creating the entry or updating the existing one. */
  function saveSlot(date: string, hour: number, activityId: string) {
    const existing = entryFor(date, hour);
    if (existing) update(existing.id, { activityId });
    else add({ date, hour, activityId });
  }

  return { ready, entryFor, saveSlot };
}
