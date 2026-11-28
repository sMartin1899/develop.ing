"use client";

import { useStoredList } from "./useStoredList";
import type { StoredItem } from "./storage";

/** Saved under "developing:profile". The app has at most one profile. */
export const PROFILE_COLLECTION = "profile";

export const PROFILE_REQUIRED_MESSAGE =
  "In order for you to use the other features of the app you have to create a profile first.";

/**
 * Whether the user has created a profile. `ready` is false until browser
 * storage has been read, so callers shouldn't decide anything before then.
 */
export function useHasProfile() {
  const { items, ready } = useStoredList<StoredItem>(PROFILE_COLLECTION);
  return { ready, hasProfile: items.length > 0 };
}
