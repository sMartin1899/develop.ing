"use client";

import { useStoredList } from "./useStoredList";
import type { StoredItem } from "./storage";

/** Saved under "developing:profile". The app has at most one profile. */
export const PROFILE_COLLECTION = "profile";

export const PROFILE_REQUIRED_MESSAGE =
  "In order for you to use the other features of the app you have to create a profile first.";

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

/**
 * The user's profile, if they've created one. `ready` is false until browser
 * storage has been read, so callers shouldn't decide anything before then.
 */
export function useProfile() {
  const { items, ready, add, update } = useStoredList<Profile>(PROFILE_COLLECTION);
  return {
    ready,
    profile: items[0] ?? null,
    createProfile: add,
    updateProfile: update,
  };
}

/** Whether the user has created a profile. See `useProfile` for `ready`. */
export function useHasProfile() {
  const { ready, profile } = useProfile();
  return { ready, hasProfile: profile !== null };
}
