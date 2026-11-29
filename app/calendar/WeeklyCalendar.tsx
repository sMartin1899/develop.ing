"use client";

import { useState } from "react";
import { formatSlotLength, slotLength, toDateKey, useCalendarEntries } from "@/lib/calendar";
import { useProfile } from "@/lib/profile";
import { ScrollArea } from "../components/ScrollArea";
import { SlotDialog } from "./SlotDialog";

/** The day is split into three 8-hour blocks; the calendar shows one at a time. */
const BLOCKS = [
  { id: "morning", label: "Morning", startHour: 3 },
  { id: "midday", label: "Midday", startHour: 11 },
  { id: "evening", label: "Evening", startHour: 19 },
] as const;
type BlockId = (typeof BLOCKS)[number]["id"];

const HOURS_PER_BLOCK = 8;
const DAYS_PER_WEEK = 7;

/** "3 AM", "12 PM", "12 AM" for an hour 0–23 (or later, wrapping past midnight). */
function formatHour(hour: number) {
  const h = hour % 24;
  const suffix = h < 12 ? "AM" : "PM";
  return `${h % 12 === 0 ? 12 : h % 12} ${suffix}`;
}

/** Midnight on the Monday of the week containing `date`. */
function startOfWeek(date: Date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysSinceMonday = (monday.getDay() + 6) % 7; // getDay(): Sunday is 0
  monday.setDate(monday.getDate() - daysSinceMonday);
  return monday;
}

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** e.g. "30 Nov – 6 Dec 2026", or "28 Dec 2026 – 3 Jan 2027". */
function formatWeekRange(start: Date, end: Date) {
  const dayMonth = { day: "numeric", month: "short" } as const;
  const full = { ...dayMonth, year: "numeric" } as const;
  const sameYear = start.getFullYear() === end.getFullYear();
  return `${start.toLocaleDateString("en-GB", sameYear ? dayMonth : full)} – ${end.toLocaleDateString("en-GB", full)}`;
}

/** e.g. "Monday 30 Nov, 3 AM–4 AM". */
function slotLabel(day: Date, hour: number) {
  const date = day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });
  return `${date.replace(",", "")}, ${formatHour(hour)}–${formatHour(hour + 1)}`;
}

const navButton =
  "rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:border-zinc-700 dark:hover:bg-zinc-800 dark:focus-visible:outline-zinc-100";

export function WeeklyCalendar() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [blockId, setBlockId] = useState<BlockId>("morning");
  // The slot whose window is open, if any.
  const [openSlot, setOpenSlot] = useState<{ day: Date; hour: number } | null>(null);
  const { profile } = useProfile();
  const { entryFor, saveSlot } = useCalendarEntries();
  const activities = profile ? [...profile.regularActivities, ...profile.goalActivities] : [];
  const activityName = (id: string) =>
    activities.find((a) => a.id === id)?.name ?? "Removed activity";

  const today = new Date();
  const weekStart = addDays(startOfWeek(today), weekOffset * DAYS_PER_WEEK);
  const days = Array.from({ length: DAYS_PER_WEEK }, (_, i) => addDays(weekStart, i));
  const block = BLOCKS.find((b) => b.id === blockId) ?? BLOCKS[0];
  const hours = Array.from({ length: HOURS_PER_BLOCK }, (_, i) => block.startHour + i);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-medium" aria-live="polite">
          {formatWeekRange(days[0], days[DAYS_PER_WEEK - 1])}
        </h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={navButton} onClick={() => setWeekOffset((w) => w - 1)}>
            ‹ Previous week
          </button>
          <button
            type="button"
            className={navButton}
            onClick={() => setWeekOffset(0)}
            disabled={weekOffset === 0}
          >
            This week
          </button>
          <button type="button" className={navButton} onClick={() => setWeekOffset((w) => w + 1)}>
            Next week ›
          </button>
        </div>
      </div>

      <div role="tablist" aria-label="Time of day" className="flex flex-wrap gap-2">
        {BLOCKS.map((b) => {
          const selected = b.id === blockId;
          return (
            <button
              key={b.id}
              type="button"
              role="tab"
              id={`tab-${b.id}`}
              aria-selected={selected}
              aria-controls="calendar-grid"
              onClick={() => setBlockId(b.id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                selected
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "border border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              }`}
            >
              {b.label}{" "}
              <span className="font-normal opacity-75">
                {formatHour(b.startHour)}–{formatHour(b.startHour + HOURS_PER_BLOCK)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Scrolls sideways when the screen is too narrow, with a fade and arrow
          on the edge while there's more to see. The left fade starts after the
          weekday column (w-28), which stays in place. */}
      <ScrollArea
        id="calendar-grid"
        role="tabpanel"
        aria-labelledby={`tab-${block.id}`}
        tabIndex={0}
        leftInset="7rem"
        className="rounded-lg border border-zinc-200 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:border-zinc-800 dark:focus-visible:outline-zinc-100"
      >
        <table className="w-full min-w-[48rem] table-fixed border-collapse text-sm">
          <caption className="sr-only">
            {block.label} hours for the week of {formatWeekRange(days[0], days[DAYS_PER_WEEK - 1])}
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="sticky left-0 z-10 w-28 bg-zinc-50 px-3 py-2 text-left font-medium dark:bg-zinc-900"
              >
                <span className="sr-only">Day</span>
              </th>
              {hours.map((hour) => (
                <th
                  key={hour}
                  scope="col"
                  className="border-l border-zinc-200 bg-zinc-50 px-2 py-2 text-center font-medium dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {formatHour(hour)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((day) => {
              const isToday = isSameDay(day, today);
              return (
                <tr key={day.toISOString()} className="border-t border-zinc-200 dark:border-zinc-800">
                  <th
                    scope="row"
                    aria-current={isToday ? "date" : undefined}
                    className={`sticky left-0 z-10 px-3 py-3 text-left font-medium ${
                      isToday
                        ? "bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200"
                        : "bg-background"
                    }`}
                  >
                    <span className="block">
                      {day.toLocaleDateString("en-GB", { weekday: "long" })}
                    </span>
                    <span className="block text-xs font-normal text-zinc-500 dark:text-zinc-400">
                      {day.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    </span>
                  </th>
                  {hours.map((hour) => {
                    const entry = entryFor(toDateKey(day), hour);
                    const name = entry ? activityName(entry.activityId) : null;
                    const minutes = entry ? slotLength(entry) : 60;
                    return (
                      <td
                        key={hour}
                        className={`h-14 border-l border-zinc-200 p-1 dark:border-zinc-800 ${
                          isToday ? "bg-amber-50/40 dark:bg-amber-950/30" : ""
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenSlot({ day, hour })}
                          aria-label={`${slotLabel(day, hour)}: ${
                            entry ? `${name}, ${formatSlotLength(minutes)}` : "empty"
                          }`}
                          className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-md px-1 text-xs focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                            entry
                              ? "border border-sky-300 hover:border-sky-500 dark:border-sky-800 dark:hover:border-sky-500"
                              : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          }`}
                        >
                          {entry && (
                            <>
                              {/* Coloured from the left in proportion to the length: 30 min fills half. */}
                              <span
                                aria-hidden="true"
                                data-fill
                                className="absolute inset-y-0 left-0 bg-sky-200 dark:bg-sky-800"
                                style={{ width: `${(minutes / 60) * 100}%` }}
                              />
                              <span className="relative line-clamp-1 font-medium break-all">{name}</span>
                              <span className="relative text-[0.7rem] text-zinc-600 dark:text-zinc-300">
                                {formatSlotLength(minutes)}
                              </span>
                            </>
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollArea>

      {openSlot && profile && (
        <SlotDialog
          slotLabel={slotLabel(openSlot.day, openSlot.hour)}
          current={entryFor(toDateKey(openSlot.day), openSlot.hour)}
          regularActivities={profile.regularActivities}
          goalActivities={profile.goalActivities}
          onSave={(fields) => saveSlot(toDateKey(openSlot.day), openSlot.hour, fields)}
          onClose={() => setOpenSlot(null)}
        />
      )}

      {block.id === "evening" && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Evening runs past midnight: 12 AM to 3 AM belongs to the evening of the day in that row.
        </p>
      )}
    </div>
  );
}
