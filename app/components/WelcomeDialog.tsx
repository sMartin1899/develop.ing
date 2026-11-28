"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { profileLinkLabel, useHasProfile } from "@/lib/profile";
import { StorageError } from "@/lib/storage";
import { useStoredList } from "@/lib/useStoredList";

// Notices the user has closed, saved so each one is shown only once.
type DismissedNotice = { id: string; notice: string; dismissedAt: string };
const NOTICE = "welcome";

/** Explains the app the first time it's opened. */
export function WelcomeDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const { items, ready, add } = useStoredList<DismissedNotice>("dismissed");
  const seen = items.some((item) => item.notice === NOTICE);
  const { hasProfile } = useHasProfile();

  // Open once storage has loaded and shows the welcome hasn't been seen.
  // Also closes it if it gets dismissed in another tab.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !ready) return;
    if (!seen && !dialog.open) dialog.showModal();
    if (seen && dialog.open) dialog.close();
  }, [ready, seen]);

  // Runs however the window is closed: either button or the Esc key.
  function handleClose() {
    if (seen) return;
    try {
      add({ notice: NOTICE, dismissedAt: new Date().toISOString() });
    } catch (error) {
      // If saving fails the window simply shows again next time.
      if (!(error instanceof StorageError)) throw error;
    }
  }

  function goToProfile() {
    dialogRef.current?.close();
    router.push("/profile");
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      aria-labelledby="welcome-title"
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-xl bg-white p-6 text-zinc-900 shadow-xl backdrop:bg-black/50 sm:p-8 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <h2 id="welcome-title" className="text-2xl font-semibold tracking-tight">
        Welcome to Develop.ing
      </h2>
      <p className="mt-4 text-zinc-700 dark:text-zinc-300">
        Develop.ing helps you build positive habits. With it you can:
      </p>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-zinc-700 dark:text-zinc-300">
        <li>
          List the activities you already do regularly, and the ones you want
          to start or get back to.
        </li>
        <li>Record what you did each day in a weekly calendar.</li>
        <li>
          See a monthly summary of where your time went, with advice on how to
          stay consistent.
        </li>
      </ul>
      <p className="mt-4 rounded-lg bg-amber-50 p-3 font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-200">
        First, create your profile. You need one before you can use any of the
        other features.
      </p>
      <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
        Everything is saved in this browser on this device only.
      </p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <form method="dialog">
          <button
            type="submit"
            className="w-full rounded-lg border border-zinc-300 px-5 py-2.5 font-medium hover:bg-zinc-100 sm:w-auto dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Close
          </button>
        </form>
        <button
          type="button"
          onClick={goToProfile}
          autoFocus
          className="rounded-lg bg-zinc-900 px-5 py-2.5 font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {profileLinkLabel(hasProfile)}
        </button>
      </div>
    </dialog>
  );
}
