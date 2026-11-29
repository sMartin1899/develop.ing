"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStoredList } from "@/lib/useStoredList";
import { CALENDAR_COLLECTION, type CalendarEntry } from "@/lib/calendar";
import { Dropdown } from "../components/Dropdown";
import { pill, selectedPill, unselectedPill } from "../components/ui";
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
              className={`${pill} ${current ? selectedPill : unselectedPill}`}
            >
              {page.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1">
          <label id="summary-year-label" htmlFor="summary-year" className="text-sm font-medium text-muted">
            Year
          </label>
          <Dropdown
            id="summary-year"
            labelId="summary-year-label"
            value={selected.year}
            options={yearOptions.map((year) => ({ value: year, label: String(year) }))}
            onChange={(year) => choose({ year })}
            className="w-32"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label id="summary-month-label" htmlFor="summary-month" className="text-sm font-medium text-muted">
            Month
          </label>
          <Dropdown
            id="summary-month"
            labelId="summary-month-label"
            value={selected.month}
            options={MONTH_NAMES.map((name, i) => ({ value: i + 1, label: name }))}
            onChange={(month) => choose({ month })}
            className="w-44"
          />
        </div>
      </div>
    </div>
  );
}
