"use client";

import { useEffect, useRef, useState } from "react";
import {
  exportBackup,
  importBackup,
  requestPersistentStorage,
  StorageError,
} from "@/lib/storage";
import { dialogClass, ghostButton, primaryButton, secondaryButton } from "./ui";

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
    <footer className="mt-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-line px-6 py-3 text-xs text-muted">
      {persisted !== "checking" && (
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${persisted ? "bg-sage-500" : "bg-sand-400"}`}
          />
          {persistLabel[String(persisted)]}
          <span aria-hidden="true">·</span>
        </span>
      )}
      <button
        type="button"
        onClick={openDialog}
        aria-haspopup="dialog"
        className="underline decoration-line underline-offset-2 hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean-600"
      >
        Backup options
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="backup-title"
        className={`${dialogClass} w-[min(28rem,calc(100%-2rem))] text-left text-base`}
      >
        <h2 id="backup-title" className="text-xl font-semibold tracking-tight">
          Back up your data
        </h2>
        <p className="mt-3 text-ink/85">
          Everything is saved only in this browser. Download a backup now and then so you
          don&apos;t lose it. Import a backup to restore your data or move it to another
          browser; this replaces the data currently in the app.
        </p>
        {persisted !== "checking" && (
          <p className="mt-3 flex items-center gap-2 text-sm text-muted">
            <span
              aria-hidden="true"
              className={`size-2 rounded-full ${persisted ? "bg-sage-500" : "bg-sand-400"}`}
            />
            {persistLabel[String(persisted)]}.
          </p>
        )}
        {message && (
          <p role="status" className="mt-4 rounded-md bg-sage-50 px-3 py-2 text-sm text-sage-700">
            {message}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={handleExport} className={primaryButton}>
            Export backup
          </button>
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className={secondaryButton}
          >
            Import backup
          </button>
          <form method="dialog" className="sm:ml-auto">
            <button type="submit" className={`w-full sm:w-auto ${ghostButton}`}>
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
