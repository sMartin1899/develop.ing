import type { Metadata } from "next";
import { RequireProfile } from "../components/ProfileRequired";
import { WeeklyCalendar } from "./WeeklyCalendar";

export const metadata: Metadata = { title: "Calendar tracking · Develop.ing" };

export default function CalendarPage() {
  return (
    <RequireProfile>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">Calendar tracking</h1>
        <WeeklyCalendar />
      </main>
    </RequireProfile>
  );
}
