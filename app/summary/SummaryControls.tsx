"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStoredList } from "@/lib/useStoredList";
import { CALENDAR_COLLECTION, type CalendarEntry } from "@/lib/calendar";
import {
  MONTH_NAMES,
  monthQuery,
  parseSummaryMonth,
  useSummaryMonth,
  type SummaryMonth,
} from "./summaryMonth";

const PAGES = [
  { href: "/summary/ranking", label: "Activity ranking" },
  { href: "/summary/average", label: "Average activity time" },
  { href: "/summary/advice", label: "Activity advice" },
] as const;

const selectClass =
  "rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950";

/** Links between the three summary pages, and the year and month fields. */
export function SummaryControls() {
  const pathname = usePathname();
  const selected = useSummaryMonth();
  const { items } = useStoredList<CalendarEntry>(CALENDAR_COLLECTION);

  // Years that have calendar entries, plus the current year and the selected one.
  const years = new Set([new Date().getFullYear(), selected.year]);
  for (const entry of items) {
    const year = Number(entry.date?.slice(0, 4));
    if (Number.isInteger(year) && year > 0) years.add(year);
  }
  const yearOptions = [...years].sort((a, b) => b - a);

  // Updates the address straight away (no page load, no extra Back step);
  // Next.js passes the change on to useSearchParams a moment later, so the
  // other field's value is read from the address itself, not from `selected`.
  function choose(change: Partial<SummaryMonth>) {
    const current = parseSummaryMonth(new URLSearchParams(window.location.search));
    window.history.replaceState(null, "", `${pathname}${monthQuery({ ...current, ...change })}`);
  }

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Summary pages" className="flex flex-wrap gap-2">
        {PAGES.map((page) => {
          const current = pathname === page.href;
          return (
            <Link
              key={page.href}
              href={`${page.href}${monthQuery(selected)}`}
              aria-current={current ? "page" : undefined}
              className={`rounded-lg px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                current
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "border border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              }`}
            >
              {page.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="summary-year" className="text-sm font-medium">
            Year
          </label>
          <select
            id="summary-year"
            value={selected.year}
            onChange={(e) => choose({ year: Number(e.target.value) })}
            className={selectClass}
          >
            {yearOptions.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="summary-month" className="text-sm font-medium">
            Month
          </label>
          <select
            id="summary-month"
            value={selected.month}
            onChange={(e) => choose({ month: Number(e.target.value) })}
            className={selectClass}
          >
            {MONTH_NAMES.map((name, i) => (
              <option key={name} value={i + 1}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
