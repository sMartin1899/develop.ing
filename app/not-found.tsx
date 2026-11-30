import type { Metadata } from "next";
import Link from "next/link";
import { card, primaryButton } from "./components/ui";

export const metadata: Metadata = { title: "Page not found · Develop.ing" };

/**
 * Shown for any address the app doesn't have (and wherever `notFound()` is
 * called). It renders inside the root layout, so the top bar and bottom line
 * stay. Kept as a Server Component with plain links, because Next.js sends
 * this file with every page.
 */
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-20">
      <div className={`${card} flex max-w-md flex-col items-center gap-4 p-8 text-center`}>
        <WiltedSprout />
        <p className="text-sm font-medium tracking-wide text-muted">Error 404</p>
        <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
        <p className="text-muted">
          Sorry, we couldn&apos;t find the page you were looking for. The address may have a typo,
          or the page may no longer exist.
        </p>
        <Link href="/" className={`${primaryButton} mt-2`}>
          Back to home
        </Link>
      </div>
    </main>
  );
}

/** Decorative drooping sprout in a sand circle. */
function WiltedSprout() {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className="size-16">
      <circle cx="32" cy="32" r="30" className="fill-sand-100" />
      <path
        d="M32 48V32c0-5 3-8 8-9M40 23c4 0 7 3 7 8-4 0-7-3-7-8ZM32 36c-2-6-7-8-12-6 1 5 6 8 12 6Z"
        fill="none"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-sand-700"
      />
      <path d="M22 48h20" strokeWidth="2.4" strokeLinecap="round" className="stroke-sand-700" />
    </svg>
  );
}
