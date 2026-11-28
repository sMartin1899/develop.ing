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

export function StorageControls() {
  const [persisted, setPersisted] = useState<Persisted>("checking");
  const [message, setMessage] = useState<string | null>(null);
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
    <div className="ml-auto flex flex-wrap items-center gap-3 text-sm">
      {persisted !== "checking" && (
        <span
          className={
            persisted ? "text-green-700 dark:text-green-400" : "text-zinc-500"
          }
        >
          {persistLabel[String(persisted)]}
        </span>
      )}
      {message && (
        <span role="status" className="text-zinc-600 dark:text-zinc-400">
          {message}
        </span>
      )}
      <button
        type="button"
        onClick={handleExport}
        className="rounded border border-zinc-300 px-3 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
      >
        Export backup
      </button>
      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        className="rounded border border-zinc-300 px-3 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
      >
        Import backup
      </button>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        onChange={handleImport}
        className="hidden"
      />
    </div>
  );
}
