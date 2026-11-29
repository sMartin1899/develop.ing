"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { newId, StorageError } from "@/lib/storage";
import { ProfileRequiredLink } from "../components/ProfileRequired";
import {
  card,
  errorText,
  ghostButton,
  inputClass as baseInput,
  primaryButton,
  secondaryButton,
} from "../components/ui";
import { formatDuration } from "@/lib/format";
import {
  FREQUENCY_PERIODS,
  isActivityComplete,
  profileLinkLabel,
  useProfile,
  type Activity,
  type FrequencyPeriod,
  type Profile,
} from "@/lib/profile";

const DESCRIPTION_MAX = 500;

// The activity being typed in. Numbers stay as text until it's added.
type ActivityDraft = {
  name: string;
  duration: string;
  purpose: string;
  timesPer: string;
  per: FrequencyPeriod;
};

type Errors = Record<string, string>;
type ListKey = "regular" | "goal";

const emptyDraft = (): ActivityDraft => ({
  name: "",
  duration: "",
  purpose: "",
  timesPer: "",
  per: "week",
});

const draftHasContent = (draft: ActivityDraft | null) =>
  !!draft && [draft.name, draft.duration, draft.purpose, draft.timesPer].some((v) => v.trim());

const isWholeNumberBetween = (value: string, min: number, max: number) =>
  /^\d+$/.test(value.trim()) && +value >= min && +value <= max;

function validateDraft(draft: ActivityDraft): Errors {
  const errors: Errors = {};
  if (!draft.name.trim()) errors.name = "Enter a name.";
  if (!isWholeNumberBetween(draft.duration, 1, 1440))
    errors.duration = "Enter minutes, from 1 to 1440.";
  if (!isWholeNumberBetween(draft.timesPer, 1, 100))
    errors.timesPer = "Enter a number from 1 to 100.";
  return errors;
}

const toActivity = (draft: ActivityDraft): Activity => ({
  id: newId(),
  name: draft.name.trim(),
  durationMinutes: Number(draft.duration),
  purpose: draft.purpose.trim(),
  timesPer: Number(draft.timesPer),
  per: draft.per,
});

const formatFrequency = (a: Activity) =>
  `${a.timesPer} ${a.timesPer === 1 ? "time" : "times"} per ${a.per}`;

const withoutKeys = (errors: Errors, ...keys: string[]): Errors =>
  Object.fromEntries(Object.entries(errors).filter(([k]) => !keys.includes(k)));

/**
 * Background (and matching border) for each added activity, so every activity
 * in the lists has its own colour. The "get better at" list starts halfway
 * through, so the two lists don't begin with the same colour.
 */
const ACTIVITY_TINTS = [
  "bg-sage-100 border-sage-200",
  "bg-sand-100 border-sand-200",
  "bg-ocean-100 border-[#c9d7e3]",
  "bg-clay-100 border-[#ebcbbf]",
  "bg-[#ece6f2] border-[#dcd2e7]",
  "bg-[#dcecea] border-[#c3dedb]",
  "bg-[#f8e6d6] border-[#efd2b8]",
  "bg-[#ebe8df] border-[#dcd7c9]",
];
const tintFor = (listId: string, index: number) =>
  ACTIVITY_TINTS[(index + (listId === "goal" ? 4 : 0)) % ACTIVITY_TINTS.length];

const UNFINISHED ="Press Add to save this activity, or Cancel to discard it.";

type ProfileFields = Pick<Profile, "description" | "regularActivities" | "goalActivities">;

/**
 * The profile page. With no profile it's a "Create a profile" form; once a
 * profile exists it's an "Edit profile" form filled in with the saved data.
 */
export function ProfileForm() {
  const { ready, profile, createProfile, updateProfile } = useProfile();
  const [saved, setSaved] = useState<"created" | "updated" | null>(null);

  if (!ready) return <div className="flex-1" />;
  if (saved) return <ProfileSaved kind={saved} onEditAgain={() => setSaved(null)} />;

  function save(fields: ProfileFields) {
    if (profile) {
      updateProfile(profile.id, fields);
      setSaved("updated");
    } else {
      createProfile({ ...fields, createdAt: new Date().toISOString() });
      setSaved("created");
    }
    window.scrollTo({ top: 0 });
  }

  // `key` gives the editor fresh fields whenever a different profile loads.
  return <ProfileEditor key={profile?.id ?? "new"} initial={profile} onSave={save} />;
}

function ProfileEditor({
  initial,
  onSave,
}: {
  initial: Profile | null;
  /** Throws StorageError if saving fails. */
  onSave: (fields: ProfileFields) => void;
}) {
  const isEdit = initial !== null;
  const [description, setDescription] = useState(initial?.description ?? "");
  const [activities, setActivities] = useState<Record<ListKey, Activity[]>>({
    regular: initial?.regularActivities ?? [],
    goal: initial?.goalActivities ?? [],
  });
  const [drafts, setDrafts] = useState<Record<ListKey, ActivityDraft | null>>({
    regular: null,
    goal: null,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [saveError, setSaveError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found: Errors = {};
    if (!description.trim()) found.description = "Please write a short description.";
    for (const key of ["regular", "goal"] as const) {
      if (draftHasContent(drafts[key])) found[`${key}-draft`] = UNFINISHED;
    }
    // The calendar needs at least one activity to pick from.
    if (activities.regular.length + activities.goal.length === 0)
      found.activities = "Add at least one activity to either list.";
    // Activities saved with missing details (e.g. from an old backup) can't
    // be edited, so they have to be removed and added again.
    else if (![...activities.regular, ...activities.goal].every(isActivityComplete))
      found.activities =
        "Some activities are missing details (marked below). Remove them and add them again.";

    setErrors(found);
    setSaveError(null);
    if (Object.keys(found).length > 0) {
      // Move focus to the first problem.
      const form = event.currentTarget;
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>("[aria-invalid='true'], [data-focus-on-error]")?.focus(),
      );
      return;
    }
    try {
      onSave({
        description: description.trim(),
        regularActivities: activities.regular,
        goalActivities: activities.goal,
      });
    } catch (error) {
      setSaveError(
        error instanceof StorageError ? error.message : "Could not save your profile.",
      );
    }
  }

  const listProps = (key: ListKey) => ({
    activities: activities[key],
    onAdd: (activity: Activity) => {
      setActivities((all) => ({ ...all, [key]: [...all[key], activity] }));
      setErrors((all) => withoutKeys(all, "activities", `${key}-draft`));
    },
    onRemove: (id: string) =>
      setActivities((all) => ({ ...all, [key]: all[key].filter((a) => a.id !== id) })),
    draft: drafts[key],
    onDraftChange: (draft: ActivityDraft | null) => {
      setDrafts((all) => ({ ...all, [key]: draft }));
      if (!draft) setErrors((all) => withoutKeys(all, `${key}-draft`));
    },
    unfinishedError: errors[`${key}-draft`],
  });

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          {profileLinkLabel(isEdit)}
        </h1>
        <p className="text-muted">
          {isEdit
            ? "Update your description and the activities you track."
            : "Tell us about yourself and the activities you want to track."}
        </p>
      </div>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div className={`${card} flex flex-col gap-2 p-5 sm:p-6`}>
          <label htmlFor="description" className="flex items-center gap-2 text-lg font-semibold">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-ocean-500" />
            About you
          </label>
          <p id="description-hint" className="text-sm text-muted">
            A short description of yourself and your hobbies or interests.
          </p>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={DESCRIPTION_MAX}
            rows={4}
            aria-invalid={!!errors.description}
            aria-describedby={`description-hint description-count${errors.description ? " description-error" : ""}`}
            className={inputClass(!!errors.description)}
          />
          <div className="flex justify-between gap-4 text-sm">
            <FieldError id="description-error" message={errors.description} />
            <span id="description-count" className="ml-auto text-muted">
              {description.length}/{DESCRIPTION_MAX}
            </span>
          </div>
        </div>

        <ActivityList
          id="regular"
          title="Activities you already do regularly"
          hint="For example running, reading or cooking."
          frequencyLabel="How often you do it"
          {...listProps("regular")}
        />

        <ActivityList
          id="goal"
          title="Activities you want to get better at"
          hint="Things you'd like to start, used to do but stopped, or don't do very often."
          frequencyLabel="How often you'd like to do it"
          {...listProps("goal")}
        />

        <div className="flex flex-col gap-3 pt-2">
          {errors.activities && (
            <p role="alert" className={`${errorText} font-medium`}>
              {errors.activities}
            </p>
          )}
          {saveError && (
            <p role="alert" className={`${errorText} font-medium`}>
              {saveError}
            </p>
          )}
          <button type="submit" className={`${primaryButton} w-full sm:w-auto sm:self-end`}>
            {isEdit ? "Save changes" : "Create a profile"}
          </button>
        </div>
      </form>
    </>
  );
}

function ActivityList({
  id,
  title,
  hint,
  frequencyLabel,
  activities,
  onAdd,
  onRemove,
  draft,
  onDraftChange,
  unfinishedError,
}: {
  id: string;
  title: string;
  hint: string;
  frequencyLabel: string;
  activities: Activity[];
  onAdd: (activity: Activity) => void;
  onRemove: (id: string) => void;
  draft: ActivityDraft | null;
  onDraftChange: (draft: ActivityDraft | null) => void;
  unfinishedError?: string;
}) {
  const [draftErrors, setDraftErrors] = useState<Errors>({});
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const fieldId = (field: string) => `${id}-draft-${field}`;

  function openDraft() {
    setDraftErrors({});
    onDraftChange(emptyDraft());
    requestAnimationFrame(() => document.getElementById(fieldId("name"))?.focus());
  }

  function closeDraft() {
    setDraftErrors({});
    onDraftChange(null);
    requestAnimationFrame(() => addButtonRef.current?.focus());
  }

  function addDraft() {
    if (!draft) return;
    const found = validateDraft(draft);
    setDraftErrors(found);
    if (Object.keys(found).length > 0) {
      const first = Object.keys(found)[0];
      document.getElementById(fieldId(first))?.focus();
      return;
    }
    onAdd(toActivity(draft));
    closeDraft();
  }

  // Enter in a field adds the activity instead of submitting the whole profile.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
      event.preventDefault();
      addDraft();
    }
  }

  const update = (changes: Partial<ActivityDraft>) =>
    draft && onDraftChange({ ...draft, ...changes });

  return (
    <div className={`${card} p-5 sm:p-6`}>
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-2 flex items-center gap-2 text-lg font-semibold">
          {/* Usual activities are sage, the ones to get better at are sand. */}
          <span
            aria-hidden="true"
            className={`size-2.5 rounded-full ${id === "goal" ? "bg-sand-400" : "bg-sage-500"}`}
          />
          {title}
        </legend>
        <p className="text-sm text-muted">{hint}</p>

        {activities.length === 0 && !draft && (
          <p className="rounded-md border border-dashed border-line p-4 text-sm text-muted">
            No activities added yet.
          </p>
        )}

        {activities.length > 0 && (
          <ul className="flex flex-col gap-2">
            {activities.map((activity, index) => (
              <li
                key={activity.id}
                className={`flex items-start justify-between gap-4 rounded-md border px-4 py-3 ${tintFor(id, index)}`}
              >
                <div className="min-w-0">
                  <p className="font-medium break-words">{activity.name}</p>
                  {!isActivityComplete(activity) && (
                    <p className={`${errorText} font-medium`}>
                      Missing details: remove it and add it again.
                    </p>
                  )}
                  <p className="text-sm text-muted">
                    {formatDuration(activity.durationMinutes)} · {formatFrequency(activity)}
                  </p>
                  {activity.purpose && (
                    <p className="text-sm break-words text-muted">{activity.purpose}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(activity.id)}
                  aria-label={`Remove ${activity.name}`}
                  className="shrink-0 rounded-md px-2 py-1 text-sm text-clay-700 hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-ocean-600"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}

        {draft ? (
          <div
            onKeyDown={handleKeyDown}
            role="group"
            aria-label={`New activity for "${title}"`}
            className="grid gap-4 rounded-md border border-sage-200 bg-sage-50 p-4 sm:grid-cols-2"
          >
            <Field id={fieldId("name")} label="Name" error={draftErrors.name} className="sm:col-span-2">
              <input
                id={fieldId("name")}
                value={draft.name}
                onChange={(e) => update({ name: e.target.value })}
                maxLength={60}
                {...invalidProps(fieldId("name"), draftErrors.name)}
              />
            </Field>

            <Field id={fieldId("duration")} label="How long it takes (minutes)" error={draftErrors.duration}>
              <input
                id={fieldId("duration")}
                type="number"
                inputMode="numeric"
                min={1}
                max={1440}
                value={draft.duration}
                onChange={(e) => update({ duration: e.target.value })}
                {...invalidProps(fieldId("duration"), draftErrors.duration)}
              />
            </Field>

            <div className="flex flex-col gap-1">
              <span id={fieldId("freq-label")} className="text-sm font-medium">
                {frequencyLabel}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby={fieldId("freq-label")}>
                <input
                  id={fieldId("timesPer")}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={100}
                  aria-label="Number of times"
                  value={draft.timesPer}
                  onChange={(e) => update({ timesPer: e.target.value })}
                  {...invalidProps(fieldId("timesPer"), draftErrors.timesPer)}
                  className={`${inputClass(!!draftErrors.timesPer)} w-20`}
                />
                <span className="text-sm">times per</span>
                <select
                  aria-label="Period"
                  value={draft.per}
                  onChange={(e) => update({ per: e.target.value as FrequencyPeriod })}
                  className={inputClass(false)}
                >
                  {FREQUENCY_PERIODS.map((period) => (
                    <option key={period} value={period}>
                      {period}
                    </option>
                  ))}
                </select>
              </div>
              <FieldError id={`${fieldId("timesPer")}-error`} message={draftErrors.timesPer} />
            </div>

            <Field id={fieldId("purpose")} label="Purpose (optional)" className="sm:col-span-2">
              <input
                id={fieldId("purpose")}
                value={draft.purpose}
                onChange={(e) => update({ purpose: e.target.value })}
                maxLength={150}
                placeholder="e.g. stay fit, relax, learn something new"
                className={inputClass(false)}
              />
            </Field>

            {unfinishedError && (
              <p role="alert" className={`${errorText} font-medium sm:col-span-2`}>
                {unfinishedError}
              </p>
            )}

            <div className="flex gap-3 sm:col-span-2">
              <button
                type="button"
                onClick={addDraft}
                data-focus-on-error={unfinishedError ? true : undefined}
                className={primaryButton}
              >
                Add
              </button>
              <button type="button" onClick={closeDraft} className={ghostButton}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            ref={addButtonRef}
            type="button"
            onClick={openDraft}
            className={`${secondaryButton} self-start`}
            aria-label={`Add an activity to "${title}"`}
          >
            + Add activity
          </button>
        )}
      </fieldset>
    </div>
  );
}

function Field({
  id,
  label,
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: React.ReactElement;
}) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className={errorText}>
      {message}
    </p>
  );
}

const invalidProps = (id: string, error?: string) => ({
  "aria-invalid": !!error,
  "aria-describedby": error ? `${id}-error` : undefined,
  className: inputClass(!!error),
});

function ProfileSaved({
  kind,
  onEditAgain,
}: {
  kind: "created" | "updated";
  onEditAgain: () => void;
}) {
  return (
    <div role="status" className={`${card} flex flex-col items-center gap-6 px-6 py-12 text-center`}>
      <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-full bg-sage-100 text-2xl text-sage-700">
        ✓
      </span>
      <h1 className="text-3xl font-semibold tracking-tight">
        {kind === "created" ? "Your profile has been created" : "Your changes have been saved"}
      </h1>
      {kind === "created" && (
        <p className="text-muted">
          You can now use the other features of the app.
        </p>
      )}
      <div className="flex flex-col flex-wrap justify-center gap-3 sm:flex-row">
        <ProfileRequiredLink href="/calendar" className={primaryButton}>
          Calendar tracking
        </ProfileRequiredLink>
        <ProfileRequiredLink href="/summary" className={primaryButton}>
          Activity summary
        </ProfileRequiredLink>
        <button type="button" onClick={onEditAgain} className={secondaryButton}>
          Edit profile
        </button>
        <Link href="/" className={secondaryButton}>
          Back to home
        </Link>
      </div>
    </div>
  );
}

const inputClass = (invalid: boolean) => `${baseInput} ${invalid ? "border-clay-600" : ""}`;
