import Link from "next/link";
import { card, primaryButton } from "./ui";

/**
 * The friendly "not found" card: a drooping sprout, "Error 404", a heading,
 * a short message and a button home. Used by `app/not-found.tsx` for unknown
 * addresses, and by pages that look up an item in browser storage and can't
 * find it (they can't call `notFound()`, which only works on the server).
 */
export function NotFoundMessage({
  title = "Page not found",
  message = "Sorry, we couldn't find the page you were looking for. The address may have a typo, or the page may no longer exist.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-20">
      <div className={`${card} flex max-w-md flex-col items-center gap-4 p-8 text-center`}>
        <WiltedSprout />
        <p className="text-sm font-medium tracking-wide text-muted">Error 404</p>
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="text-muted">{message}</p>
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
