"use client";

import { ScrollArea } from "@/app/components/ScrollArea";
import { CALENDAR_COLLECTION, type CalendarEntry } from "@/lib/calendar";
import { formatDuration } from "@/lib/format";
import { useProfile } from "@/lib/profile";
import { previousMonth, rankActivities } from "@/lib/ranking";
import { useStoredList } from "@/lib/useStoredList";
import { MONTH_NAMES, useSummaryMonth } from "../summaryMonth";

const monthLabel = (year: number, month: number) => `${MONTH_NAMES[month - 1]} ${year}`;

/** Which activities got the most time in the selected month. */
export function ActivityRanking() {
  const { year, month } = useSummaryMonth();
  const { profile } = useProfile();
  const { items: entries } = useStoredList<CalendarEntry>(CALENDAR_COLLECTION);
  const activities = profile ? [...profile.regularActivities, ...profile.goalActivities] : [];
  const rows = rankActivities(entries, activities, year, month);
  const prev = previousMonth(year, month);

  return (
    <section aria-labelledby="ranking-title" className="flex flex-col gap-4">
      <div>
        <h2 id="ranking-title" className="text-xl font-semibold tracking-tight">
          Activity ranking
        </h2>
        <p className="text-zinc-600 dark:text-zinc-400">
          Time spent on each activity in {monthLabel(year, month)}, compared with{" "}
          {monthLabel(prev.year, prev.month)}.
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 p-6 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
          No activities were recorded in {monthLabel(year, month)} or{" "}
          {monthLabel(prev.year, prev.month)}.
        </p>
      ) : (
        <ScrollArea className="rounded-lg border border-zinc-200 dark:border-zinc-800">
          <table className="w-full min-w-[28rem] border-collapse text-left">
            <thead className="bg-zinc-50 text-sm dark:bg-zinc-900">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Activity</th>
                <th scope="col" className="px-4 py-3 font-medium">Time</th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Since {MONTH_NAMES[prev.month - 1]}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.activityId}
                  className={`border-t border-zinc-200 dark:border-zinc-800 ${
                    row.minutes === 0 ? "text-zinc-500 dark:text-zinc-400" : ""
                  }`}
                >
                  <th scope="row" className="px-4 py-3 font-medium">
                    <span className="mr-3 inline-block min-w-8 tabular-nums text-zinc-500 dark:text-zinc-400">
                      #{row.position}
                    </span>
                    <span className="break-words">{row.name}</span>
                  </th>
                  <td className="px-4 py-3 tabular-nums">{formatDuration(row.minutes)}</td>
                  <td className="px-4 py-3">
                    <Change places={row.change} />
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

/** ▲ 2 (gained), ▼ 3 (lost) or – (no change). */
function Change({ places }: { places: number }) {
  if (places === 0) {
    return (
      <span className="text-zinc-500 dark:text-zinc-400">
        <span aria-hidden="true">–</span>
        <span className="sr-only">No change</span>
      </span>
    );
  }
  const gained = places > 0;
  const n = Math.abs(places);
  return (
    <span
      className={`font-medium tabular-nums ${
        gained ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"
      }`}
    >
      <span aria-hidden="true">
        {gained ? "▲" : "▼"} {n}
      </span>
      <span className="sr-only">
        {gained ? "Up" : "Down"} {n} {n === 1 ? "place" : "places"}
      </span>
    </span>
  );
}
