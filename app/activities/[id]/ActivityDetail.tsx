"use client";

import { useParams } from "next/navigation";
import { useProfile } from "@/lib/profile";
import { NotFoundMessage } from "../../components/NotFoundMessage";
import { card } from "../../components/ui";

/** The two profile lists, with the colour of their dot on the profile page. */
const LISTS = {
  regularActivities: { title: "Activities you already do regularly", dot: "bg-sage-500" },
  goalActivities: { title: "Activities you want to get better at", dot: "bg-sand-400" },
} as const;

/**
 * Shows the activity whose id is in the address: its name and which profile
 * list it's on. An id that isn't in the saved profile (or no profile at all)
 * shows the friendly "not found" message.
 */
export function ActivityDetail() {
  const { id } = useParams<{ id: string }>();
  const { ready, profile } = useProfile();

  // Show nothing until storage has been read, so "not found" never flashes.
  if (!ready) return <main className="flex-1" />;

  const listKey = profile
    ? (Object.keys(LISTS) as (keyof typeof LISTS)[]).find((key) =>
        profile[key].some((a) => a.id === id),
      )
    : undefined;
  const activity = listKey && profile?.[listKey].find((a) => a.id === id);

  if (!listKey || !activity) {
    return (
      <NotFoundMessage
        title="Activity not found"
        message="Sorry, we couldn't find this activity. It may have been removed from your profile, or the address may have a typo."
      />
    );
  }

  const list = LISTS[listKey];
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-12">
      <div className={`${card} flex flex-col gap-3 p-6 sm:p-8`}>
        <h1 className="text-3xl font-semibold tracking-tight break-words">{activity.name}</h1>
        <p className="flex items-center gap-2 text-muted">
          <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${list.dot}`} />
          <span>
            On your list: <span className="font-medium text-ink">{list.title}</span>
          </span>
        </p>
      </div>
    </main>
  );
}
