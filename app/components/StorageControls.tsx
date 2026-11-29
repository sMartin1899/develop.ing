"use client";

import { useEffect, useRef, useState } from "react";
import {
  exportBackup,
  importBackup,
  requestPersistentStorage,
  StorageError,
} from "@/lib/storage";

type Persisted = boolean | null | "checking";

const persistLabel: Record<string, string> = {
  true: "Data protected",
  false: "Data not protected: export backups regularly",
  null: "Export backups regularly",
};

/**
 * A quiet line at the bottom of every page: whether the browser agreed to
 * protect the app's data, and a "Backup options" link that opens a window
 * with Export backup and Import backup.
 */
export function StorageControls() {
  const [persisted, setPersisted] = useState<Persisted>("checking");
  const [message, setMessage] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    requestPersistentStorage().then((result) => {
      if (active) setPersisted(result);
    });
    return () => {
      active = false;
    };
  }, []);

  function openDialog() {
    setMessage(null);
    dialogRef.current?.showModal();
  }

  function handleExport() {
    try {
      const blob = new Blob([exportBackup()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `developing-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setMessage("Backup downloaded.");
    } catch (error) {
      setMessage(error instanceof StorageError ? error.message : "Export failed.");
    }
  }

  async function handleImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (
      !window.confirm(
        "Importing replaces all data currently in the app with the backup. Continue?",
      )
    ) {
      return;
    }
    try {
      importBackup(await file.text());
      setMessage("Backup imported.");
    } catch (error) {
      setMessage(error instanceof StorageError ? error.message : "Import failed.");
    }
  }

  return (
    <footer className="mt-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-zinc-100 px-6 py-3 text-xs text-zinc-500 dark:border-zinc-900 dark:text-zinc-500">
      {persisted !== "checking" && (
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${persisted ? "bg-green-600/70" : "bg-amber-500/70"}`}
          />
          {persistLabel[String(persisted)]}
          <span aria-hidden="true">·</span>
        </span>
      )}
      <button
        type="button"
        onClick={openDialog}
        aria-haspopup="dialog"
        className="underline underline-offset-2 hover:text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:hover:text-zinc-200 dark:focus-visible:outline-zinc-100"
      >
        Backup options
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="backup-title"
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl bg-white p-6 text-left text-base text-zinc-900 shadow-xl backdrop:bg-black/50 sm:p-8 dark:bg-zinc-900 dark:text-zinc-100"
      >
        <h2 id="backup-title" className="text-xl font-semibold tracking-tight">
          Back up your data
        </h2>
        <p className="mt-3 text-zinc-700 dark:text-zinc-300">
          Everything is saved only in this browser. Download a backup now and then so you
          don&apos;t lose it. Import a backup to restore your data or move it to another
          browser; this replaces the data currently in the app.
        </p>
        {persisted !== "checking" && (
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
            {persistLabel[String(persisted)]}.
          </p>
        )}
        {message && (
          <p
            role="status"
            className="mt-4 rounded-lg bg-zinc-100 px-3 py-2 text-sm dark:bg-zinc-800"
          >
            {message}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleExport}
            className="rounded-lg bg-zinc-900 px-5 py-2.5 font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Export backup
          </button>
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="rounded-lg border border-zinc-300 px-5 py-2.5 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Import backup
          </button>
          <form method="dialog" className="sm:ml-auto">
            <button
              type="submit"
              className="w-full rounded-lg px-5 py-2.5 font-medium text-zinc-600 hover:bg-zinc-100 sm:w-auto dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Close
            </button>
          </form>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          onChange={handleImport}
          className="hidden"
        />
      </dialog>
    </footer>
  );
}
