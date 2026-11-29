"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { profileLinkLabel, useHasProfile } from "@/lib/profile";
import { StorageError } from "@/lib/storage";
import { useStoredList } from "@/lib/useStoredList";
import { dialogClass, primaryButton, secondaryButton } from "./ui";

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
      className={`${dialogClass} w-[min(32rem,calc(100%-2rem))]`}
    >
      <h2 id="welcome-title" className="text-2xl font-semibold tracking-tight">
        Welcome to Develop.ing
      </h2>
      <p className="mt-4 text-ink/85">Develop.ing helps you build positive habits. With it you can:</p>
      <ul className="mt-3 space-y-2 text-ink/85">
        {[
          ["bg-sage-500", "List the activities you already do regularly, and the ones you want to start or get back to."],
          ["bg-ocean-500", "Record what you did each day in a weekly calendar."],
          ["bg-sand-400", "See a monthly summary of where your time went, with advice on how to stay consistent."],
        ].map(([dot, text]) => (
          <li key={text} className="flex gap-3">
            <span aria-hidden="true" className={`mt-2 size-2 shrink-0 rounded-full ${dot}`} />
            {text}
          </li>
        ))}
      </ul>
      <p className="mt-5 rounded-md border border-sand-200 bg-sand-50 p-3 font-medium text-sand-700">
        First, create your profile. You need one before you can use any of the other features.
      </p>
      <p className="mt-4 text-sm text-muted">Everything is saved in this browser on this device only.</p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <form method="dialog">
          <button type="submit" className={`w-full sm:w-auto ${secondaryButton}`}>
            Close
          </button>
        </form>
        <button type="button" onClick={goToProfile} autoFocus className={primaryButton}>
          {profileLinkLabel(hasProfile)}
        </button>
      </div>
    </dialog>
  );
}
