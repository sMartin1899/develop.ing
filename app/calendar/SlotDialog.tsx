"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  SLOT_LENGTHS,
  formatSlotLength,
  type SlotFields,
  type SlotLength,
} from "@/lib/calendar";
import type { Activity } from "@/lib/profile";
import { StorageError } from "@/lib/storage";
import {
  dialogClass,
  errorText,
  inputClass,
  primaryButton,
  secondaryButton,
} from "../components/ui";

export const ACTIVITY_REQUIRED_MESSAGE =
  "This is a mandatory field. Please choose an activity.";
export const LENGTH_REQUIRED_MESSAGE =
  "This is a mandatory field. Please choose the length of the activity.";

type Props = {
  /** What the dialog title says, e.g. "Monday 30 Nov, 3 AM–4 AM". */
  slotLabel: string;
  /** The slot's saved values, if it's already filled. */
  current: SlotFields | null;
  regularActivities: Activity[];
  goalActivities: Activity[];
  /** Throws StorageError if saving fails. */
  onSave: (fields: SlotFields) => void;
  /** Empties the slot. Throws StorageError if saving fails. */
  onDelete: () => void;
  onClose: () => void;
};

type Errors = { activity?: string; length?: string; save?: string };

/** Quiet clay (red) text button, like Remove on the profile page. */
const deleteButton =
  "inline-flex items-center justify-center rounded-md px-4 py-2.5 font-medium text-clay-700 transition-colors hover:bg-clay-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean-600";

/** Window for filling in one time slot. Rendered only while a slot is open. */
export function SlotDialog({
  slotLabel,
  current,
  regularActivities,
  goalActivities,
  onSave,
  onDelete,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // Start empty if the saved activity has since been removed from the profile,
  // so it has to be chosen again rather than re-saved without being shown.
  const [activityId, setActivityId] = useState(() => {
    const saved = current?.activityId ?? "";
    const exists = [...regularActivities, ...goalActivities].some((a) => a.id === saved);
    return exists ? saved : "";
  });
  const [length, setLength] = useState(
    current && SLOT_LENGTHS.includes(current.durationMinutes)
      ? String(current.durationMinutes)
      : "",
  );
  const [notes, setNotes] = useState(current?.notes ?? "");
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found: Errors = {};
    if (!activityId) found.activity = ACTIVITY_REQUIRED_MESSAGE;
    if (!length) found.length = LENGTH_REQUIRED_MESSAGE;
    if (found.activity || found.length) {
      setErrors(found);
      // Wait for the error state to render, then focus the first problem.
      requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus(),
      );
      return;
    }
    try {
      onSave({
        activityId,
        durationMinutes: Number(length) as SlotLength,
        notes: notes.trim(),
      });
    } catch (err) {
      if (!(err instanceof StorageError)) throw err;
      setErrors({ save: "This couldn't be saved. Your browser storage may be full." });
      return;
    }
    dialogRef.current?.close();
  }

  // Deletes straight away, without asking to confirm.
  function handleDelete() {
    try {
      onDelete();
    } catch (err) {
      if (!(err instanceof StorageError)) throw err;
      setErrors({ save: "This couldn't be deleted. Please try again." });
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
      className={`${dialogClass} w-[min(28rem,calc(100%-2rem))]`}
    >
      <form ref={formRef} noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
        <h2 id="slot-title" className="text-xl font-semibold tracking-tight">
          {slotLabel}
        </h2>

        <Field id="slot-activity" label="Activity" required error={errors.activity}>
          <select
            id="slot-activity"
            required
            value={activityId}
            onChange={(e) => {
              setActivityId(e.target.value);
              setErrors((prev) => ({ ...prev, activity: undefined }));
            }}
            aria-invalid={errors.activity ? true : undefined}
            aria-describedby={errors.activity ? "slot-activity-error" : undefined}
            className={inputClass}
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
        </Field>

        <Field id="slot-length" label="Length" required error={errors.length}>
          <select
            id="slot-length"
            required
            value={length}
            onChange={(e) => {
              setLength(e.target.value);
              setErrors((prev) => ({ ...prev, length: undefined }));
            }}
            aria-invalid={errors.length ? true : undefined}
            aria-describedby={errors.length ? "slot-length-error" : undefined}
            className={inputClass}
          >
            <option value="">Choose a length</option>
            {SLOT_LENGTHS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {formatSlotLength(minutes)}
              </option>
            ))}
          </select>
        </Field>

        <Field id="slot-notes" label="Notes" hint="(optional)">
          <textarea
            id="slot-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Details about what you did"
            className={inputClass}
          />
        </Field>

        {errors.save && (
          <p role="alert" className={errorText}>
            {errors.save}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {/* Only a filled slot can be deleted. */}
          {current && (
            <button
              type="button"
              onClick={handleDelete}
              className={`${deleteButton} sm:mr-auto`}
            >
              Delete
            </button>
          )}
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className={secondaryButton}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={primaryButton}
          >
            Save
          </button>
        </div>
      </form>
    </dialog>
  );
}


/** A label, the control, and its error message underneath. */
function Field({
  id,
  label,
  required,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-medium">
        {label} {required && <span aria-hidden="true">*</span>}
        {hint && <span className="font-normal text-muted">{hint}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className={errorText}>
          {error}
        </p>
      )}
    </div>
  );
}
