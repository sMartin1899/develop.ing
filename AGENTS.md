<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## About this app

This is an app tracking your positive habits.

It will allow users to record, track and receive advice over their daily activities and the ones they intend to improve.

### What it does now

It's a single-user app that runs locally, with no backend, database or login. So far it has the data storage layer, backup controls, profile creation, the weekly calendar and the activity summary with its three pages (Activity ranking, Average activity time and Activity advice).

- **Home page:** the heading "Develop.ing" (H1) with the tagline "Track your habits and better yourself" (H2) underneath, then three buttons: Create a profile ("Edit profile" once a profile exists), Calendar tracking and Activity summary.
- **Profile page (`/profile`):** without a profile it is the "Create a profile" form; once a profile exists it is the "Edit profile" form, filled in with the saved profile. Both have:
  - **About you:** a required description of the user and their hobbies or interests, up to 500 characters.
  - **Activities you already do regularly** and **Activities you want to get better at:** two lists.
    - **Adding:** "+ Add activity" opens a small form for one activity: a name (required), how long it takes in minutes (required, 1–1440), how often as "N times per day/week/month" (required, N 1–100), and an optional purpose. **Add** (or Enter) checks it and puts it in the list; **Cancel** discards it.
    - **The list:** shows each added activity on one compact line (name, then e.g. "1 h 30 min · 3 times per week", then the purpose), with **Edit** and **Remove**. The name of each saved activity is a link to its activity page (`/activities/<id>`). An activity added since the last save is plain text, because it isn't stored yet and has no page.
    - **Editing:** **Edit** turns that activity's line into the same fields as adding, filled in, with **Save** (or Enter) and **Cancel**. Save checks the fields like Add does. The activity keeps its `id`, so calendar slots and summaries show the new name. As with adding and removing, the change is stored only when the user presses the profile's submit button. Opening Edit on another activity in the same list discards unsaved changes to the first.
    - **Unfinished activities:** if the user tries to save the profile while an add form has something typed in it, saving is blocked until they press Add or Cancel. Likewise an edit form with changes blocks saving until they press Save or Cancel. An empty add form, or an edit form without changes, is ignored.
  - **Submit button** at the bottom: "Create a profile", or "Save changes" when editing. At least one activity is required across the two lists, since the calendar will need activities to choose from. Problems are shown next to each field and focus moves to the first one.
  - **After saving:** the page shows "Your profile has been created" (or "Your changes have been saved") with buttons to Calendar tracking, Activity summary, Edit profile and home. Visiting `/profile` again opens the edit form. Editing updates the same profile (its `id` and `createdAt` are kept). Leaving the page without saving discards the changes.
- **Calendar page (`/calendar`, `app/calendar/WeeklyCalendar.tsx`):** one week at a time, Monday to Sunday.
  - **Layout:** weekday names (with the date) in a column on the left, hours across the top, one block per hour. Today's row is highlighted.
  - **Time of day:** three tabs, each showing 8 hours: Morning 3 AM–11 AM, Midday 11 AM–7 PM, Evening 7 PM–3 AM. Evening's 12 AM–3 AM belong to the evening of that row's day; a note under the grid says so.
  - **Weeks:** opens on the current week, with "‹ Previous week", "This week" and "Next week ›".
  - **Narrow screens:** the grid scrolls sideways; the weekday column stays in place. See "Sideways scrolling" below for the fade and arrow.
- **Sideways scrolling (`app/components/ScrollArea.tsx`):** the calendar grid and the three summary tables scroll sideways when the screen is too narrow (e.g. a phone). While there's more to see, that edge fades out and shows a round arrow button (› on the right, ‹ on the left once scrolled) in the table's header row, so it's visible as soon as the table is. Pressing it scrolls about 80% of the visible width. The fade disappears at the end, and there's none when everything fits. Taps on the faded part still reach what's underneath. On the calendar the left fade starts after the weekday column (`leftInset="7rem"`). New tables that can be wider than a phone should use `ScrollArea`.
  - **Filling a slot:** clicking an hour block opens a window (`app/calendar/SlotDialog.tsx`) titled with the day and hour, with three fields:
    - **Activity** (mandatory): a dropdown of the activities from both profile lists, grouped by list.
    - **Length** (mandatory): 1 hour, 45 min, 30 min or 15 min.
    - **Notes** (optional): free text about what the user did.
    - Saving with a mandatory field empty shows "This is a mandatory field." with what to choose under that field, keeps the window open and moves focus to the first problem. **Save** stores the slot; **Cancel** or Esc discards changes. Clicking a filled block opens the window with its saved values, to change them.
    - **Delete** (only for a filled slot, red, on the left of the buttons) empties the slot straight away, without asking to confirm, and closes the window.
  - **How a filled block looks:** the activity name and length, with the block coloured from the left in proportion to the length (1 hour fills it, 30 min fills half, 15 min a quarter).
  - **Saved as:** one item per filled slot in the `calendar` collection (`developing:calendar`): `{ id, date: "YYYY-MM-DD" (local), hour, activityId, durationMinutes: 60 | 45 | 30 | 15, notes }`. `hour` counts from midnight of `date`, so evening slots after midnight are 24–26. Types and helpers are in `lib/calendar.ts`. Entries saved before lengths existed are shown as 1 hour. If the activity is later removed from the profile, the block shows "Removed activity".
- **Activity summary (`/summary`):** done month by month, split into three pages, each at its own address. `/summary` itself redirects to the first one.
  - **Pages:** Activity ranking (`/summary/ranking`), Average activity time (`/summary/average`) and Activity advice (`/summary/advice`).
  - **What counts in a month (all three pages, `lib/monthEntries.ts`):** a slot counts in the month of its calendar row (an evening slot after midnight counts on the row's day). Slots whose activity was removed from the profile are left out.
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
  - **Activity advice (`app/summary/advice/ActivityAdvice.tsx`, logic in `lib/advice.ts`):** compares the new activities ("Activities you want to get better at") with the usual ones ("Activities you already do regularly") for the selected month. No AI: the text is written by fixed rules from the numbers.
    - **Advice text:** 3–4 sentences about the balance only (no activity names, no tips):
      1. How many of each list were practiced, e.g. "you practiced 1 of your 3 new activities and 3 of your 4 usual ones".
      2. Time and share of the month's recorded time for each group, e.g. "New activities took 2 h (15% …) and usual activities 11 h (85%)". The two shares are whole numbers that always add up to 100.
      3. Where the time went, by the new activities' share: 0% "None of your time went to…", under 25% "…only a small share", 25–49% "…a solid share", exactly 50% "split evenly", over 50% "more time on your new activities".
      4. Which list had the larger part practiced (practiced ÷ listed), or "The same proportion…".
    - **Special cases (one sentence instead):** no activities recorded that month, or the profile has no new or no usual activities.
    - **Table under the text:** two rows, New and Usual, with Practiced ("1 of 3"), Time and Share of time ("–" when nothing was recorded).
  - **Shared top part (`app/summary/SummaryShell.tsx`, `app/summary/SummaryControls.tsx`):** the title "Activity summary", links to the three pages (the current one highlighted), and **Year** and **Month** dropdowns.
  - **Year and month:** kept in the address as `?year=2026&month=11`, so they carry over when switching between the three pages and survive a reload. Changing them doesn't add Back-button steps. Without (or with invalid) values the current month is used. The Year list has the current year plus every year that has calendar entries. `useSummaryMonth()` in `app/summary/summaryMonth.ts` returns the selected `{ year, month }` for the pages to use.
  - **Profile required:** each summary page is wrapped in `RequireProfile` (inside `SummaryShell`). It's done per page rather than in a shared `layout.tsx`, because a layout that hides its pages makes the Next.js dev server report an "instant navigation" error.
- **"Create a profile" vs "Edit profile":** links to the profile page use `profileLinkLabel()` from `lib/profile.ts` (the home button and the top bar via `app/components/ProfileLink.tsx`, and the welcome window), so they say "Edit profile" once a profile exists. The "Create a profile" buttons in the profile-required message stay as they are, because that message only appears without a profile. The tab title is "Profile · Develop.ing", because the server can't tell whether a profile exists.
- **Welcome window:** shown the first time the app is opened, on any page (`app/components/WelcomeDialog.tsx`). It explains what the app does and says the user must create a profile before using the other features. It has two buttons: "Create a profile" (or "Edit profile" if one exists; goes to `/profile`) and "Close". However it's closed (either button or Esc), it's saved as seen in the `dismissed` collection and doesn't appear again.
- **Profile required:** `/calendar` and `/summary` can't be used without a **complete** profile.
  - **Having a profile:** means the `profile` collection (`developing:profile`) has an item. The profile page creates it. `lib/profile.ts` defines the `Profile` and `Activity` types, `useProfile()` (reads, creates or updates the profile) and `useHasProfile()` (returns `hasProfile` and `isComplete`).
  - **Complete (`isProfileComplete()`):** the saved profile could have come from the profile form: a non-empty description, both activity lists, at least one activity, and every activity with a name, a duration of 1–1440 minutes, "times per" of 1–100 and a period of day, week or month (`isActivityComplete()`).
  - **Incomplete profile** (e.g. hand-edited data or an old backup): the calendar and summary show "Your profile isn't complete yet. Finish it to use the other features of the app." with "Edit profile" instead of the page, and their links show the same message in a window. The profile page still opens it: `useProfile()` returns a safe copy (`normalizeProfile()`: missing lists become empty, missing text ""), and activities missing details are marked "Missing details: edit it to fill them in." Saving is blocked until they're edited (or removed).
  - **Links:** clicking a link to these pages without a profile shows a window with the message "In order for you to use the other features of the app you have to create a profile first." and the buttons "Create a profile" and "Close", instead of opening the page.
  - **Direct address:** typing `/calendar` or any `/summary` address directly shows the same message on the page, with "Create a profile" and "Back to home".
  - **Rule for new code:** every link to a profile-only page must use `ProfileRequiredLink`, and every profile-only page must be wrapped in `RequireProfile`. Both are in `app/components/ProfileRequired.tsx`.
- **Not found page (`app/not-found.tsx`):** any address the app doesn't have (e.g. `/nonsense` or `/summary/xyz`) shows a friendly page instead of a blank or default screen. It keeps the top bar and bottom line, and shows a drooping-sprout picture, "Error 404", the heading "Page not found", a short apology saying the address may have a typo or the page may no longer exist, and a "Back to home" button. The tab title is "Page not found · Develop.ing" and the response status is 404. It's a Server Component with plain links, because Next.js sends this file with every page. Calling `notFound()` in a page shows it too. The card itself is `app/components/NotFoundMessage.tsx` (with an optional title and message), so pages that look things up in browser storage can show it too, since they can't call `notFound()` (it only works on the server).
- **Activity page (`/activities/<id>`, `app/activities/[id]/`):** the detail page for one profile activity, found by its `id` in the saved profile. It shows the activity's name as the heading and which list it's on ("On your list: Activities you already do regularly" or "…want to get better at", with the list's coloured dot). It's linked from the activity names on the profile page.
  - **Not found:** an id that isn't in the saved profile (a removed activity, a typo, or no profile at all) shows the not found card with "Activity not found" and "Sorry, we couldn't find this activity. It may have been removed from your profile, or the address may have a typo." This is decided in the browser after reading storage, so the response status is 200, not 404.
  - **How it's built:** `page.tsx` is a Server Component that sets the tab title ("Activity · Develop.ing", since the server can't read the activity) and wraps `ActivityDetail.tsx` in Suspense. `ActivityDetail` reads the id with `useParams()` and the profile with `useProfile()`. With Cache Components, reading the address has to be inside a Suspense boundary.
  - **No profile gate:** it isn't wrapped in `RequireProfile`. An activity only exists inside a profile, so without one every address is simply not found. An incomplete profile's activities still open, like the profile page.
- **Top bar (on every page):**
  - A Home link.
  - A profile link: "Create a profile", or "Edit profile" once a profile exists (`app/components/ProfileLink.tsx`).
  - "Calendar tracking" (`/calendar`) and "Activity summary" (`/summary`, which opens Activity ranking). Both use `ProfileRequiredLink`, so without a profile they show the profile-required window instead.
- **Bottom line (on every page, `app/components/StorageControls.tsx`):** a quiet, small grey line at the very bottom of the page.
  - A status saying whether the browser agreed to protect the app's data ("Data protected" or "Data not protected: export backups regularly"), with a small green or amber dot.
  - **"Backup options"** (an underlined link-style button) opens the "Back up your data" window. It explains that data is saved only in this browser, repeats the status, and has:
    - **Export backup:** downloads all app data as a JSON file.
    - **Import backup:** replaces all app data with a backup file, after asking the user to confirm.
    - **Close** (or Esc).
  - Messages ("Backup downloaded.", "Backup imported." or an error) appear inside the window and are cleared when it's opened again.

### Pages

| Route | File | Contents |
|---|---|---|
| `/` | `app/page.tsx` | Home page: app name, tagline, and buttons to the three sections below |
| `/profile` | `app/profile/page.tsx`, form in `app/profile/ProfileForm.tsx` | Create a profile form, or Edit profile form once a profile exists |
| `/calendar` | `app/calendar/page.tsx`, grid in `app/calendar/WeeklyCalendar.tsx` | Calendar tracking: weekly calendar of hour blocks, each filled with an activity from the profile. Needs a profile. |
| `/summary` | `app/summary/page.tsx` | Redirects to `/summary/ranking` |
| `/summary/ranking` | `app/summary/ranking/page.tsx`, table in `ActivityRanking.tsx` | Activity ranking for the selected month. Needs a profile. |
| `/summary/average` | `app/summary/average/page.tsx`, table in `AverageActivityTime.tsx` | Average activity time for the selected month. Needs a profile. |
| `/summary/advice` | `app/summary/advice/page.tsx`, content in `ActivityAdvice.tsx` | Activity advice: new vs usual activities for the selected month. Needs a profile. |
| `/activities/<id>` | `app/activities/[id]/page.tsx`, content in `ActivityDetail.tsx` | One profile activity: its name and which list it's on. Unknown ids show "Activity not found". |
| any other address | `app/not-found.tsx` | Friendly "Page not found" message with a button back home |

The shared layout, with the top bar and the bottom line, is in `app/layout.tsx`. The backup and persistence controls (bottom line and backup window) are in `app/components/StorageControls.tsx`.

## Stack

- Next.js 16 (App Router; pages live in `app/`)
- React 19
- TypeScript
- Tailwind CSS 4 for styling

## Design

Light, warm and calm, inspired by a soft habit-tracker style. Light theme only (no dark mode).

- **Colours (`app/globals.css`, Tailwind theme):**
  - `cream`: page background; `paper`: cards, top bar and windows; `line`: borders; `ink`: text; `muted`: secondary text.
  - `sage`: progress and filled or selected states (filled calendar blocks, selected tabs and summary page links, gains in the ranking, usual activities).
  - `ocean` (dusty blue): main actions (primary buttons, focus outlines, scroll arrows).
  - `sand`: highlights (today in the calendar, the advice text, the "create your profile first" note, activities to get better at, the "not protected" dot).
  - `clay`: losses in the ranking, errors and Remove.
  - Each has a few shades, e.g. `sage-50` to `sage-700`; see `globals.css`.
- **Font:** Inter (`next/font/google`).
- **Shapes:** cards and windows `rounded-lg` (8px) with a soft border and small shadow; buttons and inputs `rounded-md`; tabs and page links are rounded pills.
- **Shared classes (`app/components/ui.ts`):** `primaryButton`, `secondaryButton`, `ghostButton`, `pill` with `selectedPill` / `unselectedPill`, `card`, `inputClass`, `dialogClass`, `errorText`, `tableHead`, `tableRow`. Use these in new code instead of writing button, card or window styles again.
- **Calendar weekdays:** each weekday cell has its own shade of sage, Monday lightest to Sunday deepest (`DAY_SHADES` in `app/calendar/WeeklyCalendar.tsx`). Today's cell stays sand.
- **Profile activities:** every added activity is a card with its own pastel background (`ACTIVITY_TINTS` in `app/profile/ProfileForm.tsx`, 8 colours; the "get better at" list starts halfway through so the two lists don't begin with the same colour; colours repeat after 8).
- **Dropdowns (`app/components/Dropdown.tsx`):** the summary's Year and Month fields are pill-shaped custom dropdowns instead of native selects (a native select's list can't be styled). The list fades in (300 ms); options highlight with a slow fade (500 ms) on mouse movement or arrow keys; the chosen option is bold with a ✓. Keyboard: Enter/Space/↓ opens, ↑ ↓ Home End move, Enter/Space chooses, Esc or Tab closes, typing a letter jumps to the next option starting with it; clicking outside closes. The button has `data-value` with the current value and options have `data-value`. Use `Dropdown` for any new choice fields.
- **Distinct touches:** a sprout mark next to "Home"; a decorative progress ring above the home title; the home section buttons are cards with a coloured ring (sage, ocean, sand); coloured dots next to section titles (About you ocean, usual activities sage, activities to get better at sand).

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
