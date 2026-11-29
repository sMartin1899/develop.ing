"use client";

import { useSearchParams } from "next/navigation";

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export type SummaryMonth = { year: number; month: number /* 1–12 */ };

/**
 * The month the summary is for, from `?year=2026&month=11` in the address.
 * Missing or invalid values fall back to the current month.
 */
export function useSummaryMonth(): SummaryMonth {
  return parseSummaryMonth(useSearchParams());
}

/** Reads year and month from search params; invalid or missing means this month. */
export function parseSummaryMonth(params: { get(name: string): string | null }): SummaryMonth {
  const now = new Date();
  const year = Number(params.get("year"));
  const month = Number(params.get("month"));
  const validYear = Number.isInteger(year) && year >= 1000 && year <= 9999;
  const validMonth = Number.isInteger(month) && month >= 1 && month <= 12;
  return validYear && validMonth
    ? { year, month }
    : { year: now.getFullYear(), month: now.getMonth() + 1 };
}

/** "?year=2026&month=11", for links and address changes. */
export const monthQuery = ({ year, month }: SummaryMonth) =>
  `?year=${year}&month=${month}`;
