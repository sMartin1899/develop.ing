<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## About this app

This is an app tracking your positive habits.

It will allow users to record, track and receive advice over their daily activities and the ones they intend to improve.

### What it does now

It's a single-user app that runs locally, with no backend, database or login. So far it has the data storage layer, backup controls, profile creation, the weekly calendar and the structure of the activity summary. Activity ranking and Average activity time are built; Activity advice hasn't been.

- **Home page:** the heading "Develop.ing" (H1) with the tagline "Track your habits and better yourself" (H2) underneath, then three buttons: Create a profile ("Edit profile" once a profile exists), Calendar tracking and Activity summary.
- **Profile page (`/profile`):** without a profile it is the "Create a profile" form; once a profile exists it is the "Edit profile" form, filled in with the saved profile. Both have:
  - **About you:** a required description of the user and their hobbies or interests, up to 500 characters.
  - **Activities you already do regularly** and **Activities you want to get better at:** two lists.
    - **Adding:** "+ Add activity" opens a small form for one activity: a name (required), how long it takes in minutes (required, 1–1440), how often as "N times per day/week/month" (required, N 1–100), and an optional purpose. **Add** (or Enter) checks it and puts it in the list; **Cancel** discards it.
    - **The list:** shows each added activity on one compact line (name, then e.g. "1 h 30 min · 3 times per week", then the purpose), with **Remove**.
    - **Unfinished activities:** if the user tries to create the profile while an activity form has something typed in it, saving is blocked until they press Add or Cancel. An empty open form is ignored.
  - **Submit button** at the bottom: "Create a profile", or "Save changes" when editing. At least one activity is required across the two lists, since the calendar will need activities to choose from. Problems are shown next to each field and focus moves to the first one.
  - **After saving:** the page shows "Your profile has been created" (or "Your changes have been saved") with buttons to Calendar tracking, Activity summary, Edit profile and home. Visiting `/profile` again opens the edit form. Editing updates the same profile (its `id` and `createdAt` are kept). Leaving the page without saving discards the changes.
- **Calendar page (`/calendar`, `app/calendar/WeeklyCalendar.tsx`):** one week at a time, Monday to Sunday.
  - **Layout:** weekday names (with the date) in a column on the left, hours across the top, one block per hour. Today's row is highlighted.
  - **Time of day:** three tabs, each showing 8 hours: Morning 3 AM–11 AM, Midday 11 AM–7 PM, Evening 7 PM–3 AM. Evening's 12 AM–3 AM belong to the evening of that row's day; a note under the grid says so.
  - **Weeks:** opens on the current week, with "‹ Previous week", "This week" and "Next week ›".
  - **Narrow screens:** the grid scrolls sideways with a scroll bar at the bottom; the weekday column stays in place.
  - **Filling a slot:** clicking an hour block opens a window (`app/calendar/SlotDialog.tsx`) titled with the day and hour, with three fields:
    - **Activity** (mandatory): a dropdown of the activities from both profile lists, grouped by list.
    - **Length** (mandatory): 1 hour, 45 min, 30 min or 15 min.
    - **Notes** (optional): free text about what the user did.
    - Saving with a mandatory field empty shows "This is a mandatory field." with what to choose under that field, keeps the window open and moves focus to the first problem. **Save** stores the slot; **Cancel** or Esc discards changes. Clicking a filled block opens the window with its saved values, to change them.
  - **How a filled block looks:** the activity name and length, with the block coloured from the left in proportion to the length (1 hour fills it, 30 min fills half, 15 min a quarter).
  - **Saved as:** one item per filled slot in the `calendar` collection (`developing:calendar`): `{ id, date: "YYYY-MM-DD" (local), hour, activityId, durationMinutes: 60 | 45 | 30 | 15, notes }`. `hour` counts from midnight of `date`, so evening slots after midnight are 24–26. Types and helpers are in `lib/calendar.ts`. Entries saved before lengths existed are shown as 1 hour. If the activity is later removed from the profile, the block shows "Removed activity".
- **Activity summary (`/summary`):** done month by month, split into three pages, each at its own address. `/summary` itself redirects to the first one.
  - **Pages:** Activity ranking (`/summary/ranking`), Average activity time (`/summary/average`) and Activity advice (`/summary/advice`). Activity advice still shows only a "coming soon" section; its content hasn't been specified yet.
  - **What counts in a month (both built pages, `lib/monthEntries.ts`):** a slot counts in the month of its calendar row (an evening slot after midnight counts on the row's day). Slots whose activity was removed from the profile are left out.
  - **Activity ranking (`app/summary/ranking/ActivityRanking.tsx`, logic in `lib/ranking.ts`):** which activities got the most time in the selected month, compared with the month before.
    - **Columns:** Activity (with its position, e.g. "#1 Reading"), Time (total for the month, e.g. "1 h 30 min") and "Since <previous month>": ▲ places gained (green), ▼ places lost (red) or – for no change.
    - **Time:** the sum of the lengths of the month's calendar slots for that activity. A slot counts in the month of its calendar row (an evening slot after midnight counts on the row's day). Slots whose activity was removed from the profile are left out.
    - **Order:** activities used this month first, most time first, #1 at the top. Equal times are in alphabetical order with separate positions.
    - **Not used this month but used last month:** listed after the used ones with 0 min, in the order they ranked last month. Their positions continue from the bottom of the used ones, so the one that ranked highest last month has lost the most places.
    - **Not used this month or last month:** not shown.
    - **Change:** last month's position minus this month's. An activity that wasn't used last month counts as having been one place below last month's last place, so it can show a gain, no change or even a loss (e.g. if last month had nothing, the new #1 shows – and #2 shows ▼ 1).
    - **Nothing in either month:** a message says no activities were recorded in those months.
  - **Average activity time (`app/summary/average/AverageActivityTime.tsx`, logic in `lib/averages.ts`):** only activities used in the selected month.
    - **Columns:** Activity, "Average per week" (e.g. "1 h 10 min") and "Practiced" (e.g. "4 days in 3 weeks", singular for 1).
    - **Average per week:** the month's total time for the activity divided by the weeks in the month, counted as days ÷ 7 (30 days = 4.29 weeks), rounded to the nearest minute. It's always the whole month, even for the current, unfinished month. The text above the table states the divisor.
    - **Days:** different calendar days with at least one slot. **Weeks:** different Monday–Sunday weeks with at least one slot, so a week that starts in the previous month counts if the activity was done on its days in this month.
    - **Order:** most time first; equal times alphabetical.
    - **No activities that month:** a message says so.
  - **Shared top part (`app/summary/SummaryShell.tsx`, `app/summary/SummaryControls.tsx`):** the title "Activity summary", links to the three pages (the current one highlighted), and **Year** and **Month** dropdowns.
  - **Year and month:** kept in the address as `?year=2026&month=11`, so they carry over when switching between the three pages and survive a reload. Changing them doesn't add Back-button steps. Without (or with invalid) values the current month is used. The Year list has the current year plus every year that has calendar entries. `useSummaryMonth()` in `app/summary/summaryMonth.ts` returns the selected `{ year, month }` for the pages to use.
  - **Profile required:** each summary page is wrapped in `RequireProfile` (inside `SummaryShell`). It's done per page rather than in a shared `layout.tsx`, because a layout that hides its pages makes the Next.js dev server report an "instant navigation" error.
- **"Create a profile" vs "Edit profile":** links to the profile page use `profileLinkLabel()` from `lib/profile.ts` (the home button and the top bar via `app/components/ProfileLink.tsx`, and the welcome window), so they say "Edit profile" once a profile exists. The "Create a profile" buttons in the profile-required message stay as they are, because that message only appears without a profile. The tab title is "Profile · Develop.ing", because the server can't tell whether a profile exists.
- **Welcome window:** shown the first time the app is opened, on any page (`app/components/WelcomeDialog.tsx`). It explains what the app does and says the user must create a profile before using the other features. It has two buttons: "Create a profile" (or "Edit profile" if one exists; goes to `/profile`) and "Close". However it's closed (either button or Esc), it's saved as seen in the `dismissed` collection and doesn't appear again.
- **Profile required:** `/calendar` and `/summary` can't be used without a profile.
  - **Having a profile:** means the `profile` collection (`developing:profile`) has an item. The profile page creates it. `lib/profile.ts` defines the `Profile` and `Activity` types, `useProfile()` (reads, creates or updates the profile) and `useHasProfile()` (checks whether one exists).
  - **Links:** clicking a link to these pages without a profile shows a window with the message "In order for you to use the other features of the app you have to create a profile first." and the buttons "Create a profile" and "Close", instead of opening the page.
  - **Direct address:** typing `/calendar` or any `/summary` address directly shows the same message on the page, with "Create a profile" and "Back to home".
  - **Rule for new code:** every link to a profile-only page must use `ProfileRequiredLink`, and every profile-only page must be wrapped in `RequireProfile`. Both are in `app/components/ProfileRequired.tsx`.
- **Top bar (on every page):**
  - A Home link.
  - A profile link: "Create a profile", or "Edit profile" once a profile exists (`app/components/ProfileLink.tsx`).
  - "Calendar tracking" (`/calendar`) and "Activity summary" (`/summary`, which opens Activity ranking). Both use `ProfileRequiredLink`, so without a profile they show the profile-required window instead.
  - A status message saying whether the browser agreed to protect the app's data.
  - **Export backup:** downloads all app data as a JSON file.
  - **Import backup:** replaces all app data with a backup file, after asking the user to confirm.

### Pages

| Route | File | Contents |
|---|---|---|
| `/` | `app/page.tsx` | Home page: app name, tagline, and buttons to the three sections below |
| `/profile` | `app/profile/page.tsx`, form in `app/profile/ProfileForm.tsx` | Create a profile form, or Edit profile form once a profile exists |
| `/calendar` | `app/calendar/page.tsx`, grid in `app/calendar/WeeklyCalendar.tsx` | Calendar tracking: weekly calendar of hour blocks, each filled with an activity from the profile. Needs a profile. |
| `/summary` | `app/summary/page.tsx` | Redirects to `/summary/ranking` |
| `/summary/ranking` | `app/summary/ranking/page.tsx`, table in `ActivityRanking.tsx` | Activity ranking for the selected month. Needs a profile. |
| `/summary/average` | `app/summary/average/page.tsx`, table in `AverageActivityTime.tsx` | Average activity time for the selected month. Needs a profile. |
| `/summary/advice` | `app/summary/advice/page.tsx` | Activity advice: year/month fields and a "coming soon" section. Needs a profile. |

The shared layout, with the top bar, is in `app/layout.tsx`. The backup and persistence controls are in `app/components/StorageControls.tsx`.

## Stack

- Next.js 16 (App Router; pages live in `app/`)
- React 19
- TypeScript
- Tailwind CSS 4 for styling

## Data storage

- **Where data lives:** in the browser's `localStorage`. There's no backend. Data survives reloads and closing and reopening the tab.
- **Format:** each list of items is saved as a JSON array under its own key with the prefix `developing:`, e.g. `developing:activities`. Every item has a string `id`.
- **`lib/storage.ts`:** the only file that touches browser storage. It reads and writes lists, notifies the app of changes (including changes from other tabs), asks the browser to protect the data with `navigator.storage.persist()`, and handles backup export and import.
  - Failed saves throw a `StorageError`.
  - Unreadable stored data is read as an empty list.
  - Import checks the whole file before changing anything, and restores the previous data if saving fails partway.
- **`lib/useStoredList.ts`:** in components, use `useStoredList<T>("collection")`. It returns `{ items, ready, add, update, remove }`, and each change is saved immediately. `ready` is false during server rendering, so screens can show a loading state instead of an empty list.
- **Data can still be lost:** the browser may delete it if the user clears site data, uses a private window, or the disk runs low. Safari can also delete it after 7 days without a visit. Export backup is the safety net.
- **Data belongs to the exact address:** use `http://localhost:3000`. Running on another port shows empty data.

## Running it

- `npm install`: install dependencies
- `npm run dev`: start the dev server at http://localhost:3000. If port 3000 is busy, free it rather than using the port Next.js offers instead, or your saved data won't appear.
- `npm run build` then `npm run start`: production build and run, also at http://localhost:3000
- `npm run lint`: check the code

## Rules

- Keep the generated Next.js block above unchanged. Add project notes below it.
- Every shared document must be shared on purpose: by default only the owner can see a document, and sharing with a third party must be an explicit action that can be revoked.
- Use TypeScript and Tailwind for all new code. Don't add a new library without saying why.
- Run `npm run lint` before you call a change done.
