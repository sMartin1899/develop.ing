"use client";

import { ScrollArea } from "@/app/components/ScrollArea";
import { averageActivityTime, daysInMonth, weeksInMonth } from "@/lib/averages";
import { CALENDAR_COLLECTION, type CalendarEntry } from "@/lib/calendar";
import { formatDuration } from "@/lib/format";
import { useProfile } from "@/lib/profile";
import { useStoredList } from "@/lib/useStoredList";
import { MONTH_NAMES, useSummaryMonth } from "../summaryMonth";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Average time per week, and days/weeks practiced, for the selected month. */
export function AverageActivityTime() {
  const { year, month } = useSummaryMonth();
  const { profile } = useProfile();
  const { items: entries } = useStoredList<CalendarEntry>(CALENDAR_COLLECTION);
  const activities = profile ? [...profile.regularActivities, ...profile.goalActivities] : [];
  const rows = averageActivityTime(entries, activities, year, month);
  const label = `${MONTH_NAMES[month - 1]} ${year}`;
  const days = daysInMonth(year, month);
  const weeks = weeksInMonth(year, month).toFixed(1);

  return (
    <section aria-labelledby="average-title" className="flex flex-col gap-4">
      <div>
        <h2 id="average-title" className="text-xl font-semibold tracking-tight">
          Average activity time
        </h2>
        <p className="text-zinc-600 dark:text-zinc-400">
          Activities used in {label}. The average per week is the month&apos;s total divided by{" "}
          {weeks} weeks ({days} days ÷ 7).
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 p-6 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
          No activities were recorded in {label}.
        </p>
      ) : (
        <ScrollArea className="rounded-lg border border-zinc-200 dark:border-zinc-800">
          <table className="w-full min-w-[28rem] border-collapse text-left">
            <thead className="bg-zinc-50 text-sm dark:bg-zinc-900">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Activity</th>
                <th scope="col" className="px-4 py-3 font-medium">Average per week</th>
                <th scope="col" className="px-4 py-3 font-medium">Practiced</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.activityId} className="border-t border-zinc-200 dark:border-zinc-800">
                  <th scope="row" className="px-4 py-3 font-medium break-words">
                    {row.name}
                  </th>
                  <td className="px-4 py-3 tabular-nums">{formatDuration(row.minutesPerWeek)}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {plural(row.days, "day")} in {plural(row.weeks, "week")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollArea>
      )}
    </section>
  );
}
