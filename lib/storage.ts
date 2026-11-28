// The only module that talks to browser storage. Everything else in the app
// goes through these functions, so switching to IndexedDB later only means
// rewriting this file.
//
// Data lives in localStorage under keys prefixed with KEY_PREFIX. Each key
// holds one JSON array (a "collection"), e.g. "developing:activities".

export const KEY_PREFIX = "developing:";
const BACKUP_FORMAT = "developing-backup";
const BACKUP_VERSION = 1;

export type StoredItem = { id: string };

export class StorageError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "StorageError";
  }
}

const storageKey = (collection: string) => `${KEY_PREFIX}${collection}`;

function getStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    // Some browsers throw when storage is disabled.
    return null;
  }
}

/** Raw JSON string for a collection, or null if nothing has been saved. */
export function readRaw(collection: string): string | null {
  return getStorage()?.getItem(storageKey(collection)) ?? null;
}

/** Turns a raw stored string into a list. Unreadable data gives an empty list. */
export function parseList<T extends StoredItem>(raw: string | null): T[] {
  if (raw === null) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? (value as T[]) : [];
  } catch {
    return [];
  }
}

export function readList<T extends StoredItem>(collection: string): T[] {
  return parseList<T>(readRaw(collection));
}

/** Saves a whole collection. Throws StorageError if the browser refuses. */
export function writeList<T extends StoredItem>(
  collection: string,
  items: T[],
): void {
  const storage = getStorage();
  if (!storage) throw new StorageError("Browser storage is not available.");
  try {
    storage.setItem(storageKey(collection), JSON.stringify(items));
  } catch (cause) {
    throw new StorageError(
      "Could not save. Browser storage may be full or disabled.",
      { cause },
    );
  }
  notify();
}

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

// --- Change notifications -------------------------------------------------
// Lets React re-render when data changes in this tab (writeList) or in
// another tab of the same app (the browser's "storage" event).

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith(KEY_PREFIX)) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

// --- Persistence ----------------------------------------------------------

/**
 * Asks the browser not to delete this app's data when disk space runs low.
 * Returns true if the data is protected, false if the browser said no,
 * and null if the browser doesn't support the request.
 */
export async function requestPersistentStorage(): Promise<boolean | null> {
  if (typeof navigator === "undefined" || !navigator.storage?.persist) {
    return null;
  }
  try {
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return null;
  }
}

// --- Backup ---------------------------------------------------------------

type Backup = {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  collections: Record<string, unknown[]>;
};

function appKeys(storage: Storage): string[] {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(KEY_PREFIX)) keys.push(key);
  }
  return keys;
}

/** All app data as a JSON string, ready to download. */
export function exportBackup(): string {
  const storage = getStorage();
  if (!storage) throw new StorageError("Browser storage is not available.");
  const collections: Record<string, unknown[]> = {};
  for (const key of appKeys(storage)) {
    const name = key.slice(KEY_PREFIX.length);
    collections[name] = parseList(storage.getItem(key));
  }
  const backup: Backup = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    collections,
  };
  return JSON.stringify(backup, null, 2);
}

/**
 * Replaces all app data with the contents of a backup file.
 * Checks the whole file before changing anything, and restores the previous
 * data if saving fails partway.
 */
export function importBackup(json: string): void {
  const storage = getStorage();
  if (!storage) throw new StorageError("Browser storage is not available.");

  let backup: Partial<Backup>;
  try {
    backup = JSON.parse(json);
  } catch {
    throw new StorageError("This file is not valid JSON.");
  }
  if (
    backup?.format !== BACKUP_FORMAT ||
    typeof backup.collections !== "object" ||
    backup.collections === null
  ) {
    throw new StorageError("This file is not a Develop.ing backup.");
  }
  if ((backup.version ?? 0) > BACKUP_VERSION) {
    throw new StorageError("This backup was made by a newer version of the app.");
  }
  const entries = Object.entries(backup.collections);
  if (entries.some(([, items]) => !Array.isArray(items))) {
    throw new StorageError("This backup file is damaged.");
  }

  const previous = new Map<string, string>();
  for (const key of appKeys(storage)) {
    previous.set(key, storage.getItem(key) ?? "[]");
  }
  try {
    previous.forEach((_, key) => storage.removeItem(key));
    for (const [name, items] of entries) {
      storage.setItem(storageKey(name), JSON.stringify(items));
    }
  } catch (cause) {
    appKeys(storage).forEach((key) => storage.removeItem(key));
    previous.forEach((value, key) => storage.setItem(key, value));
    throw new StorageError(
      "Could not import. Browser storage may be full. Your data was not changed.",
      { cause },
    );
  } finally {
    notify();
  }
}
