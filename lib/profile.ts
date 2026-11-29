"use client";

import { useMemo } from "react";
import { useStoredList } from "./useStoredList";
import type { StoredItem } from "./storage";

/** Saved under "developing:profile". The app has at most one profile. */
export const PROFILE_COLLECTION = "profile";

export const PROFILE_REQUIRED_MESSAGE =
  "In order for you to use the other features of the app you have to create a profile first.";

/** Shown instead when a profile exists but is missing something. */
export const PROFILE_INCOMPLETE_MESSAGE =
  "Your profile isn't complete yet. Finish it to use the other features of the app.";

export const FREQUENCY_PERIODS = ["day", "week", "month"] as const;
export type FrequencyPeriod = (typeof FREQUENCY_PERIODS)[number];

export type Activity = {
  id: string;
  name: string;
  /** How long one session takes. */
  durationMinutes: number;
  purpose: string;
  /** How often: `timesPer` times per `per`, e.g. 3 times per week. */
  timesPer: number;
  per: FrequencyPeriod;
};

export type Profile = StoredItem & {
  /** A short description of the user, their hobbies and interests. */
  description: string;
  /** Activities the user already does regularly. */
  regularActivities: Activity[];
  /** Activities the user wants to start, get back to, or do more often. */
  goalActivities: Activity[];
  createdAt: string;
};

/** Label for links to the profile page: "Create a profile" or "Edit profile". */
export const profileLinkLabel = (hasProfile: boolean) =>
  hasProfile ? "Edit profile" : "Create a profile";

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * Turns saved activity data into a complete `Activity`, filling in anything
 * missing or invalid. Entries without a text `id` can't be referenced by the
 * calendar, so they're dropped.
 */
function normalizeActivities(value: unknown): Activity[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isObject).flatMap((a) => {
    if (typeof a.id !== "string" || !a.id) return [];
    const per = FREQUENCY_PERIODS.includes(a.per as FrequencyPeriod) ? (a.per as FrequencyPeriod) : "week";
    return [
      {
        id: a.id,
        name: typeof a.name === "string" && a.name.trim() ? a.name : "Unnamed activity",
        durationMinutes:
          typeof a.durationMinutes === "number" && a.durationMinutes > 0 ? a.durationMinutes : 0,
        purpose: typeof a.purpose === "string" ? a.purpose : "",
        timesPer: typeof a.timesPer === "number" && a.timesPer > 0 ? a.timesPer : 1,
        per,
      },
    ];
  });
}

/**
 * Makes sure a saved profile has every field the app relies on, so incomplete
 * or hand-edited data (e.g. from an old backup) can't crash a page. Missing
 * lists become empty lists, missing text becomes "".
 */
export function normalizeProfile(saved: Profile): Profile {
  const raw: Record<string, unknown> = isObject(saved) ? saved : {};
  return {
    ...saved,
    description: typeof raw.description === "string" ? raw.description : "",
    regularActivities: normalizeActivities(raw.regularActivities),
    goalActivities: normalizeActivities(raw.goalActivities),
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : "",
  };
}

const isWholeNumberBetween = (value: unknown, min: number, max: number) =>
  typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;

/** Whether one saved activity meets the profile form's rules. */
export function isActivityComplete(a: unknown) {
  return (
    isObject(a) &&
    typeof a.id === "string" &&
    a.id !== "" &&
    typeof a.name === "string" &&
    a.name.trim() !== "" &&
    isWholeNumberBetween(a.durationMinutes, 1, 1440) &&
    isWholeNumberBetween(a.timesPer, 1, 100) &&
    FREQUENCY_PERIODS.includes(a.per as FrequencyPeriod)
  );
}

/**
 * Whether a saved profile is complete, i.e. it could have been saved by the
 * profile form: a description, both activity lists, every activity valid,
 * and at least one activity. The other features (calendar and summary) can
 * only be used with a complete profile.
 */
export function isProfileComplete(saved: unknown): boolean {
  if (!isObject(saved)) return false;
  const { description, regularActivities, goalActivities } = saved;
  return (
    typeof description === "string" &&
    description.trim() !== "" &&
    Array.isArray(regularActivities) &&
    Array.isArray(goalActivities) &&
    regularActivities.length + goalActivities.length > 0 &&
    [...regularActivities, ...goalActivities].every(isActivityComplete)
  );
}

/**
 * The user's profile, if they've created one. `ready` is false until browser
 * storage has been read, so callers shouldn't decide anything before then.
 * - `profile` is always safe to read (see `normalizeProfile`), so the profile
 *   page can open an incomplete profile for the user to finish.
 * - `isComplete` says whether the saved profile meets the form's rules.
 */
export function useProfile() {
  const { items, ready, add, update } = useStoredList<Profile>(PROFILE_COLLECTION);
  const saved = items[0];
  const profile = useMemo(() => (saved ? normalizeProfile(saved) : null), [saved]);
  return {
    ready,
    profile,
    isComplete: saved ? isProfileComplete(saved) : false,
    createProfile: add,
    updateProfile: update,
  };
}

/**
 * Whether the user has created a profile, and whether it's complete. See
 * `useProfile` for `ready`.
 */
export function useHasProfile() {
  const { ready, profile, isComplete } = useProfile();
  return { ready, hasProfile: profile !== null, isComplete };
}
