import { Suspense, type ReactNode } from "react";
import { RequireProfile } from "../components/ProfileRequired";
import { SummaryControls } from "./SummaryControls";

/**
 * Shared by the three summary pages: the profile check, title, page links and
 * year/month fields, then the page's own section (`children`).
 */
export function SummaryShell({ children }: { children: ReactNode }) {
  return (
    <RequireProfile>
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">Activity summary</h1>
        {/* These read the year and month from the address, so they render in the browser. */}
        <Suspense fallback={<div className="h-28" />}>
          <SummaryControls />
        </Suspense>
        <Suspense>{children}</Suspense>
      </main>
    </RequireProfile>
  );
}

/** Body of a summary page whose content hasn't been specified yet. */
export function ComingSoonSection({ title }: { title: string }) {
  return (
    <section className="flex flex-col gap-2 rounded-lg border border-dashed border-zinc-300 p-6 dark:border-zinc-700">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="text-zinc-600 dark:text-zinc-400">This section is coming soon.</p>
    </section>
  );
}
