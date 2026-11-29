import { slotLength, type CalendarEntry } from "./calendar";
import { formatDuration } from "./format";
import { entriesInMonth } from "./monthEntries";
import type { Profile } from "./profile";

export type GroupStats = {
  /** Activities in this profile list. */
  listed: number;
  /** How many of them have at least one slot in the month. */
  practiced: number;
  /** Total minutes in the month. */
  minutes: number;
  /** Share of the month's recorded time, 0–100 (whole numbers adding up to 100). */
  share: number;
};

export type GroupComparison = {
  /** "Activities you want to get better at". */
  newActivities: GroupStats;
  /** "Activities you already do regularly". */
  usualActivities: GroupStats;
  totalMinutes: number;
};

/** Compares the two profile lists for one month (see `entriesInMonth` for what counts). */
export function compareGroups(
  entries: CalendarEntry[],
  profile: Profile,
  year: number,
  month: number,
): GroupComparison {
  const activities = [...profile.regularActivities, ...profile.goalActivities];
  const minutesById = new Map<string, number>();
  for (const entry of entriesInMonth(entries, activities, year, month)) {
    minutesById.set(entry.activityId, (minutesById.get(entry.activityId) ?? 0) + slotLength(entry));
  }

  const group = (list: Profile["goalActivities"]) => ({
    listed: list.length,
    practiced: list.filter((a) => minutesById.has(a.id)).length,
    minutes: list.reduce((sum, a) => sum + (minutesById.get(a.id) ?? 0), 0),
  });
  const n = group(profile.goalActivities);
  const u = group(profile.regularActivities);
  const totalMinutes = n.minutes + u.minutes;
  // Round one share and give the other the rest, so they always add up to 100.
  const newShare = totalMinutes ? Math.round((n.minutes / totalMinutes) * 100) : 0;
  const usualShare = totalMinutes ? 100 - newShare : 0;

  return {
    newActivities: { ...n, share: newShare },
    usualActivities: { ...u, share: usualShare },
    totalMinutes,
  };
}

/**
 * 3–4 sentences comparing new and usual activities for the month. Written by
 * fixed rules (no AI):
 * 1. How many of each list were practiced.
 * 2. Time and share of time for each group.
 * 3. Where the time went, by the new activities' share:
 *    0% none, under 25% a small share, 25–49% a solid share, 50% even, over 50% more.
 * 4. Which list had the larger part practiced.
 */
export function adviceSentences(c: GroupComparison, monthLabel: string): string[] {
  const { newActivities: n, usualActivities: u } = c;

  if (n.listed === 0) {
    return [
      "Your profile has no activities you want to get better at, so there's nothing to compare yet.",
    ];
  }
  if (u.listed === 0) {
    return ["Your profile has no usual activities, so there's nothing to compare yet."];
  }
  if (c.totalMinutes === 0) {
    return [`No activities were recorded in ${monthLabel}, so there's nothing to compare yet.`];
  }

  const sentences = [
    `In ${monthLabel} you practiced ${n.practiced} of your ${n.listed} new ${
      n.listed === 1 ? "activity" : "activities"
    } and ${u.practiced} of your ${u.listed} usual ${u.listed === 1 ? "one" : "ones"}.`,
    `New activities took ${formatDuration(n.minutes)} (${n.share}% of your recorded time) and usual activities ${formatDuration(u.minutes)} (${u.share}%).`,
  ];

  if (n.minutes === 0) {
    sentences.push("None of your time went to the activities you want to get better at.");
  } else if (n.share < 25) {
    sentences.push("Most of your time went to your usual activities, and your new ones got only a small share.");
  } else if (n.share < 50) {
    sentences.push("Your usual activities still took most of your time, but your new ones got a solid share.");
  } else if (n.share === 50) {
    sentences.push("Your time was split evenly between new and usual activities.");
  } else {
    sentences.push("You spent more time on your new activities than on your usual ones.");
  }

  // Compare the proportion of each list practiced (cross-multiplied to avoid rounding).
  const newPart = n.practiced * u.listed;
  const usualPart = u.practiced * n.listed;
  if (newPart > usualPart) {
    sentences.push("A larger part of your new activities got practiced than of your usual ones.");
  } else if (newPart < usualPart) {
    sentences.push("A smaller part of your new activities got practiced than of your usual ones.");
  } else {
    sentences.push("The same proportion of your new and usual activities got practiced.");
  }

  return sentences;
}
