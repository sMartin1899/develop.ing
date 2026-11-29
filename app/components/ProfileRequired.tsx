"use client";

import Link from "next/link";
import { useRef, type ComponentProps, type ReactNode } from "react";
import {
  PROFILE_INCOMPLETE_MESSAGE,
  PROFILE_REQUIRED_MESSAGE,
  profileLinkLabel,
  useHasProfile,
} from "@/lib/profile";

/**
 * Wraps a page that needs a complete profile. Without one, shows the
 * "create a profile first" message (or "finish your profile" if one exists
 * but is incomplete) instead of the page. This also covers people who type
 * the address directly.
 */
export function RequireProfile({ children }: { children: ReactNode }) {
  const { ready, hasProfile, isComplete } = useHasProfile();
  // Show nothing until storage has been read, so the page never flashes.
  if (!ready) return <main className="flex-1" />;
  if (isComplete) return children;
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-32 text-center">
      <p className="max-w-md text-lg font-medium">
        {hasProfile ? PROFILE_INCOMPLETE_MESSAGE : PROFILE_REQUIRED_MESSAGE}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/profile" className={primaryButton}>
          {profileLinkLabel(hasProfile)}
        </Link>
        <Link href="/" className={secondaryButton}>
          Back to home
        </Link>
      </div>
    </main>
  );
}

/**
 * A link to a page that needs a complete profile. Without one, clicking it
 * shows the "create a profile first" (or "finish your profile") message
 * instead of opening the page. Use it for every link to a profile-only page,
 * including in navigation.
 */
export function ProfileRequiredLink({
  onClick,
  children,
  ...props
}: ComponentProps<typeof Link>) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { ready, hasProfile, isComplete } = useHasProfile();

  return (
    <>
      <Link
        {...props}
        onClick={(event) => {
          onClick?.(event);
          // Before storage has loaded, let the click through: the page's
          // RequireProfile check still blocks it.
          if (ready && !isComplete) {
            event.preventDefault();
            dialogRef.current?.showModal();
          }
        }}
      >
        {children}
      </Link>
      <dialog
        ref={dialogRef}
        aria-label="Profile required"
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl bg-white p-6 text-center text-zinc-900 shadow-xl backdrop:bg-black/50 sm:p-8 dark:bg-zinc-900 dark:text-zinc-100"
      >
        <p className="text-lg font-medium">
          {hasProfile ? PROFILE_INCOMPLETE_MESSAGE : PROFILE_REQUIRED_MESSAGE}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
          <form method="dialog">
            <button type="submit" className={`w-full sm:w-auto ${secondaryButton}`}>
              Close
            </button>
          </form>
          <Link
            href="/profile"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            className={primaryButton}
          >
            {profileLinkLabel(hasProfile)}
          </Link>
        </div>
      </dialog>
    </>
  );
}

const primaryButton =
  "rounded-lg bg-zinc-900 px-5 py-2.5 font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";
const secondaryButton =
  "rounded-lg border border-zinc-300 px-5 py-2.5 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";
