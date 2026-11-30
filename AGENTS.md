<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## About this app

Develop.ing is a single-user habit tracker that runs locally at http://localhost:3000, with no backend, database or login. The user describes themselves and two lists of activities in a profile, records what they did in a weekly calendar, and sees monthly summaries and advice.

### Pages

| Route | Files | Contents |
|---|---|---|
| `/` | `app/page.tsx` | Home: title, tagline, buttons to the three sections |
| `/profile` | `app/profile/ProfileForm.tsx` | Create a profile, or Edit profile once one exists |
| `/calendar` | `app/calendar/WeeklyCalendar.tsx`, `SlotDialog.tsx` | Weekly calendar of hour blocks. Needs a complete profile. |
| `/summary` | `app/summary/page.tsx` | Redirects to `/summary/ranking` |
| `/summary/ranking`, `/average`, `/advice` | `app/summary/*/`, logic in `lib/ranking.ts`, `lib/averages.ts`, `lib/advice.ts` | Monthly summaries. Need a complete profile. |
| `/activities/<id>` | `app/activities/[id]/ActivityDetail.tsx` | One activity: its name and which list it's on |
| anything else | `app/not-found.tsx` | Friendly "Page not found" |

`app/layout.tsx` adds the top bar (Home, profile link, Calendar tracking, Activity summary), the bottom line (`StorageControls.tsx`: data protection status and the Backup options window with Export/Import) and the first-visit `WelcomeDialog.tsx`.

### Things to know before changing code

- **Profile (`lib/profile.ts`):** at most one profile, with a `description`, `regularActivities` ("already do regularly", called "usual" in the summary) and `goalActivities` ("want to get better at", called "new").
  - On the profile page, adding, editing and removing activities only changes the form. Nothing is stored until the submit button is pressed, and an add form with text in it (or an edit form with changes) blocks saving.
  - Editing keeps the activity's `id`, which calendar entries point to. Only saved activities link to their `/activities/<id>` page.
  - Links to `/profile` use `profileLinkLabel()` ("Create a profile" or "Edit profile").
- **Complete profile required:** the calendar and summary need a *complete* profile (`isProfileComplete()`: a description, both lists, at least one activity, and every activity valid per `isActivityComplete()`). Incomplete data (an old backup or hand edits) still opens safely on the profile page through `normalizeProfile()`, which marks the activities to fix.
  - **Rule for new code:** wrap every profile-only page in `RequireProfile`, and link to it with `ProfileRequiredLink` (both in `app/components/ProfileRequired.tsx`).
  - Do the check in each page, not in a `layout.tsx`: a layout that hides its pages makes the dev server report an "instant navigation" error.
- **Calendar (`lib/calendar.ts`):** one week (Monday to Sunday) in three 8-hour tabs: Morning 3 AM–11 AM, Midday 11 AM–7 PM, Evening 7 PM–3 AM.
  - An entry is `{ id, date: "YYYY-MM-DD" (local), hour, activityId, durationMinutes: 60 | 45 | 30 | 15, notes }`. `hour` counts from midnight of `date`, so the evening's 12 AM–2 AM slots are hours 24–26 of that row's day.
  - A slot whose activity was removed from the profile shows "Removed activity". Delete empties a slot without asking to confirm.
- **Summary:** month by month.
  - The year and month are in the address (`?year=2026&month=11`) and are changed with `history.replaceState`. `useSearchParams` lags behind that, so change handlers read `window.location`. Pages get the month from `useSummaryMonth()`.
  - A slot counts in its calendar row's month, and slots of removed activities are left out (`lib/monthEntries.ts`).
  - **Ranking:** most time first, ties alphabetical with separate positions. Activities used last month but not this month come next, in last month's order. Activities unused in both months aren't shown. Change = last month's position minus this month's; an activity not used last month counts as one place below last month's last.
  - **Average:** only activities used this month. Per week = month total ÷ (days in month ÷ 7), always the whole month. "N days in M weeks" counts Monday–Sunday weeks.
  - **Advice:** no AI. Fixed rules write 3–4 sentences comparing new and usual activities by how many were practiced and their share of time. The shares are whole numbers that add up to 100.
- **Reading the address:** with Cache Components on, `useParams` and `useSearchParams` must be used inside a Suspense boundary.
- **Not found:** `app/not-found.tsx` handles unknown addresses. Keep it a Server Component with plain links, because Next.js sends it with every page. Pages that look items up in browser storage can't call `notFound()` (it only works on the server), so they render `NotFoundMessage` themselves, and the status stays 200. The activity page does this and isn't wrapped in `RequireProfile`: without a profile, every id is simply not found.

## Stack

- Next.js 16 (App Router; pages live in `app/`)
- React 19
- TypeScript
- Tailwind CSS 4 for styling

## Design

- **Light theme only.** Colour roles (Tailwind theme in `app/globals.css`):
  - `cream` page, `paper` cards and windows, `line` borders, `ink` text, `muted` secondary text.
  - `sage` for filled, selected and progress states and for usual activities; `ocean` for main actions and focus; `sand` for highlights (today, the advice text, activities to get better at); `clay` for losses, errors, Remove and Delete.
- **Font:** Inter.
- **Reuse the shared pieces instead of writing new styles:**
  - `app/components/ui.ts` for buttons, pills, cards, inputs, windows, error text and tables.
  - `Dropdown` for choice fields (a native select's list can't be styled).
  - `ScrollArea` for anything that can be wider than a phone (it adds an edge fade and an arrow).
  - Native `<dialog>` with `showModal()` for windows.
- **Per-item colours:** `DAY_SHADES` for the calendar weekdays, `ACTIVITY_TINTS` for profile activities.

## Data storage

- **Where:** `localStorage`, one JSON array per collection under `developing:<name>`: `profile`, `calendar` and `dismissed`. Every item has a string `id`.
- **Why:** chosen after comparing browser storage options. The data is small and there's one user, so localStorage is simpler than IndexedDB, and no browser option guarantees the data won't be deleted. So the app asks for `navigator.storage.persist()` and offers JSON export/import as the backup.
- **Access:** only `lib/storage.ts` touches browser storage. Failed saves throw `StorageError`, unreadable data reads as an empty list, and import checks the whole file first and restores the old data if saving fails partway.
- **In components:** use `useStoredList<T>("collection")`, which returns `{ items, ready, add, update, remove }`. `ready` is false during server rendering, so show a loading state until then rather than "empty" or "not found".
- **Port:** data belongs to the exact address, so always use port 3000.

## Running it

- `npm install`: install dependencies
- `npm run dev`: start the dev server at http://localhost:3000. If port 3000 is busy, free it rather than using the port Next.js offers instead, or your saved data won't appear. If a page fails with "Jest worker encountered 2 child process exceptions", restart the dev server.
- `npm run build` then `npm run start`: production build and run, also at http://localhost:3000
- `npm run lint`: check the code

## Rules

- Keep the generated Next.js block above unchanged. Add project notes below it.
- Every shared document must be shared on purpose: by default only the owner can see a document, and sharing with a third party must be an explicit action that can be revoked.
- Use TypeScript and Tailwind for all new code. Don't add a new library without saying why.
- Run `npm run lint` before you call a change done.
