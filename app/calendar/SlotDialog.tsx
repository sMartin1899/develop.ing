"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Activity } from "@/lib/profile";
import { StorageError } from "@/lib/storage";

export const ACTIVITY_REQUIRED_MESSAGE =
  "This is a mandatory field. Please choose an activity.";

type Props = {
  /** What the dialog title says, e.g. "Monday 30 Nov, 3 AM–4 AM". */
  slotLabel: string;
  /** The slot's current activity, if it has one. */
  currentActivityId: string | null;
  regularActivities: Activity[];
  goalActivities: Activity[];
  /** Throws StorageError if saving fails. */
  onSave: (activityId: string) => void;
  onClose: () => void;
};

/** Window for filling in one time slot. Rendered only while a slot is open. */
export function SlotDialog({
  slotLabel,
  currentActivityId,
  regularActivities,
  goalActivities,
  onSave,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const selectRef = useRef<HTMLSelectElement>(null);
  const [activityId, setActivityId] = useState(currentActivityId ?? "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activityId) {
      setError(ACTIVITY_REQUIRED_MESSAGE);
      selectRef.current?.focus();
      return;
    }
    try {
      onSave(activityId);
    } catch (err) {
      if (!(err instanceof StorageError)) throw err;
      setError("This couldn't be saved. Your browser storage may be full.");
      return;
    }
    dialogRef.current?.close();
  }

  const option = (a: Activity) => (
    <option key={a.id} value={a.id}>
      {a.name}
    </option>
  );

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="slot-title"
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl bg-white p-6 text-zinc-900 shadow-xl backdrop:bg-black/50 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
        <h2 id="slot-title" className="text-xl font-semibold tracking-tight">
          {slotLabel}
        </h2>

        <div className="flex flex-col gap-2">
          <label htmlFor="slot-activity" className="font-medium">
            Activity <span aria-hidden="true">*</span>
          </label>
          <select
            ref={selectRef}
            id="slot-activity"
            required
            value={activityId}
            onChange={(e) => {
              setActivityId(e.target.value);
              setError(null);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "slot-activity-error" : undefined}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 aria-invalid:border-red-600 dark:border-zinc-700 dark:bg-zinc-950 dark:aria-invalid:border-red-400"
          >
            <option value="">Choose an activity</option>
            {regularActivities.length > 0 && (
              <optgroup label="Activities you already do regularly">
                {regularActivities.map(option)}
              </optgroup>
            )}
            {goalActivities.length > 0 && (
              <optgroup label="Activities you want to get better at">
                {goalActivities.map(option)}
              </optgroup>
            )}
          </select>
          {error && (
            <p id="slot-activity-error" role="alert" className="text-sm text-red-700 dark:text-red-400">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-lg border border-zinc-300 px-5 py-2.5 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-zinc-900 px-5 py-2.5 font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Save
          </button>
        </div>
      </form>
    </dialog>
  );
}
