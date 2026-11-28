"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  newId,
  parseList,
  readList,
  readRaw,
  subscribe,
  writeList,
  type StoredItem,
} from "./storage";

// Returned during server rendering and hydration, when localStorage can't be
// read. Lets components show a loading state instead of an empty list.
const NOT_LOADED = "\u0000not-loaded";

/**
 * A list of items saved in the browser. Changes are written immediately, so
 * they survive reloads and reopening the tab, and other open tabs update too.
 *
 * Example: const { items, ready, add, update, remove } =
 *   useStoredList<Activity>("activities");
 */
export function useStoredList<T extends StoredItem>(collection: string) {
  // The snapshot is the raw JSON string. Strings compare by value, so React
  // only re-renders when the stored data actually changes.
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(collection),
    () => NOT_LOADED,
  );
  const ready = raw !== NOT_LOADED;
  const items = useMemo(
    () => (ready ? parseList<T>(raw) : []),
    [raw, ready],
  );

  // Each change re-reads storage first, so it never overwrites edits made in
  // another tab since this one last rendered. These throw StorageError if
  // saving fails.
  const add = useCallback(
    (item: Omit<T, "id">): T => {
      const created = { ...item, id: newId() } as T;
      writeList(collection, [...readList<T>(collection), created]);
      return created;
    },
    [collection],
  );

  const update = useCallback(
    (id: string, changes: Partial<Omit<T, "id">>) => {
      writeList(
        collection,
        readList<T>(collection).map((item) =>
          item.id === id ? { ...item, ...changes } : item,
        ),
      );
    },
    [collection],
  );

  const remove = useCallback(
    (id: string) => {
      writeList(
        collection,
        readList<T>(collection).filter((item) => item.id !== id),
      );
    },
    [collection],
  );

  return { items, ready, add, update, remove };
}
