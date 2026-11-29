"use client";

import { ScrollArea } from "@/app/components/ScrollArea";
import { adviceSentences, compareGroups, type GroupStats } from "@/lib/advice";
import { CALENDAR_COLLECTION, type CalendarEntry } from "@/lib/calendar";
import { formatDuration } from "@/lib/format";
import { useProfile } from "@/lib/profile";
import { useStoredList } from "@/lib/useStoredList";
import { MONTH_NAMES, useSummaryMonth } from "../summaryMonth";

/** New activities compared with usual ones for the selected month. */
export function ActivityAdvice() {
  const { year, month } = useSummaryMonth();
  const { profile } = useProfile();
  const { items: entries } = useStoredList<CalendarEntry>(CALENDAR_COLLECTION);
  if (!profile) return null; // the page's profile check shows a message instead
  const label = `${MONTH_NAMES[month - 1]} ${year}`;
  const comparison = compareGroups(entries, profile, year, month);
  const sentences = adviceSentences(comparison, label);

  return (
    <section aria-labelledby="advice-title" className="flex flex-col gap-4">
      <div>
        <h2 id="advice-title" className="text-xl font-semibold tracking-tight">
          Activity advice
        </h2>
        <p className="text-zinc-600 dark:text-zinc-400">
          Your new activities (the ones you want to get better at) compared with your usual
          ones in {label}.
        </p>
      </div>

      <p data-testid="advice-text" className="rounded-lg bg-zinc-50 p-5 leading-relaxed dark:bg-zinc-900">
        {sentences.join(" ")}
      </p>

      <ScrollArea className="rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full min-w-[30rem] border-collapse text-left">
          <thead className="bg-zinc-50 text-sm dark:bg-zinc-900">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Activities</th>
              <th scope="col" className="px-4 py-3 font-medium">Practiced</th>
              <th scope="col" className="px-4 py-3 font-medium">Time</th>
              <th scope="col" className="px-4 py-3 font-medium">Share of time</th>
            </tr>
          </thead>
          <tbody>
            <GroupRow
              name="New"
              hint="want to get better at"
              stats={comparison.newActivities}
              hasTime={comparison.totalMinutes > 0}
            />
            <GroupRow
              name="Usual"
              hint="already do regularly"
              stats={comparison.usualActivities}
              hasTime={comparison.totalMinutes > 0}
            />
          </tbody>
        </table>
      </ScrollArea>
    </section>
  );
}

function GroupRow({
  name,
  hint,
  stats,
  hasTime,
}: {
  name: string;
  hint: string;
  stats: GroupStats;
  hasTime: boolean;
}) {
  return (
    <tr className="border-t border-zinc-200 dark:border-zinc-800">
      <th scope="row" className="px-4 py-3 font-medium">
        {name}
        <span className="block text-xs font-normal text-zinc-500 dark:text-zinc-400">{hint}</span>
      </th>
      <td className="px-4 py-3 tabular-nums">
        {stats.practiced} of {stats.listed}
      </td>
      <td className="px-4 py-3 tabular-nums">{formatDuration(stats.minutes)}</td>
      <td className="px-4 py-3 tabular-nums">{hasTime ? `${stats.share}%` : "–"}</td>
    </tr>
  );
}
