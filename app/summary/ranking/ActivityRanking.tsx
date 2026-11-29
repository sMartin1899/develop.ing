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
        <p className="text-muted">
          Time spent on each activity in {monthLabel(year, month)}, compared with{" "}
          {monthLabel(prev.year, prev.month)}.
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line bg-paper/60 p-6 text-muted">
          No activities were recorded in {monthLabel(year, month)} or{" "}
          {monthLabel(prev.year, prev.month)}.
        </p>
      ) : (
        <ScrollArea className="rounded-lg border border-line bg-paper shadow-sm">
          <table className="w-full min-w-[28rem] border-collapse text-left">
            <thead className="bg-sage-50 text-sm text-muted">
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
                  className={`border-t border-line ${
                    row.minutes === 0 ? "text-muted" : ""
                  }`}
                >
                  <th scope="row" className="px-4 py-3 font-medium">
                    <span className="mr-3 inline-block min-w-8 tabular-nums text-muted">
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
      <span className="text-muted">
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
        gained ? "text-sage-700" : "text-clay-700"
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
