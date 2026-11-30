import type { Metadata } from "next";
import { Suspense } from "react";
import { ActivityDetail } from "./ActivityDetail";

// The server can't read the activity (it's in browser storage), so the tab
// title is generic.
export const metadata: Metadata = { title: "Activity · Develop.ing" };

/** One profile activity, at `/activities/<activity id>`. */
export default function ActivityPage() {
  return (
    // ActivityDetail reads the id from the address, which with Cache
    // Components has to happen inside a Suspense boundary.
    <Suspense fallback={<main className="flex-1" />}>
      <ActivityDetail />
    </Suspense>
  );
}
