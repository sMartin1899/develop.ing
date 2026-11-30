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
  /** How much of the hour the activity took: 15, 30, 45 or 60 minutes. */
  durationMinutes: SlotLength;
  /** Optional details about what the user did. */
  notes: string;
};

/** The lengths a slot can be filled for, in the order they're offered. */
export const SLOT_LENGTHS = [60, 45, 30, 15] as const;
export type SlotLength = (typeof SLOT_LENGTHS)[number];

export const formatSlotLength = (minutes: SlotLength) =>
  minutes === 60 ? "1 hour" : `${minutes} min`;

/** The slot's length, treating entries saved before lengths existed as 1 hour. */
export const slotLength = (entry: CalendarEntry): SlotLength =>
  SLOT_LENGTHS.includes(entry.durationMinutes) ? entry.durationMinutes : 60;

export type SlotFields = Pick<CalendarEntry, "activityId" | "durationMinutes" | "notes">;

/** Local "YYYY-MM-DD" for a date (not UTC, so the day never shifts). */
export function toDateKey(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The calendar entries, plus a lookup, a save and a delete for one slot. */
export function useCalendarEntries() {
  const { items, ready, add, update, remove } =
    useStoredList<CalendarEntry>(CALENDAR_COLLECTION);

  const entryFor = (date: string, hour: number) =>
    items.find((e) => e.date === date && e.hour === hour) ?? null;

  /** Fills the slot, creating the entry or updating the existing one. */
  function saveSlot(date: string, hour: number, fields: SlotFields) {
    const existing = entryFor(date, hour);
    if (existing) update(existing.id, fields);
    else add({ date, hour, ...fields });
  }

  /** Empties the slot. Does nothing if it's already empty. */
  function deleteSlot(date: string, hour: number) {
    const existing = entryFor(date, hour);
    if (existing) remove(existing.id);
  }

  return { ready, entryFor, saveSlot, deleteSlot };
}
