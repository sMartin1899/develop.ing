<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## About this app

This is an app tracking your positive habits.

It will allow users to record, track and receive advice over their daily activities and the ones they intend to improve.

The full feature plan is in `Develop.ing.txt`.

### What it does now

It's a single-user app that runs locally, with no backend, database or login. So far it has the data storage layer and backup controls, but no habit features yet. The habit screens (profile, activity lists, weekly calendar, monthly summary) haven't been built.

- **Home page:** the heading "Develop.ing" (H1) with the tagline "Track your habits and better yourself" (H2) underneath, then three buttons: Create a profile, Calendar tracking and Activity summary. Each opens a "coming soon" placeholder page.
- **Welcome window:** shown the first time the app is opened, on any page (`app/components/WelcomeDialog.tsx`). It explains what the app does and says the user must create a profile before using the other features. It has two buttons: "Create a profile" (goes to `/profile`) and "Close". However it's closed (either button or Esc), it's saved as seen in the `dismissed` collection and doesn't appear again.- **Profile required:** `/calendar` and `/summary` can't be used without a profile.
  - **Having a profile:** means the `profile` collection (`developing:profile`) has an item. `useHasProfile()` in `lib/profile.ts` checks this. The profile page doesn't create one yet, so for now both pages are always blocked.
  - **Links:** clicking a link to these pages without a profile shows a window with the message "In order for you to use the other features of the app you have to create a profile first." and the buttons "Create a profile" and "Close", instead of opening the page.
  - **Direct address:** typing `/calendar` or `/summary` directly shows the same message on the page, with "Create a profile" and "Back to home".
  - **Rule for new code:** every link to a profile-only page must use `ProfileRequiredLink`, and every profile-only page must be wrapped in `RequireProfile`. Both are in `app/components/ProfileRequired.tsx`.
- **Top bar (on every page):**
  - A Home link.
  - A status message saying whether the browser agreed to protect the app's data.
  - **Export backup:** downloads all app data as a JSON file.
  - **Import backup:** replaces all app data with a backup file, after asking the user to confirm.

### Pages

| Route | File | Contents |
|---|---|---|
| `/` | `app/page.tsx` | Home page: app name, tagline, and buttons to the three sections below |
| `/profile` | `app/profile/page.tsx` | Create a profile: "coming soon" placeholder |
| `/calendar` | `app/calendar/page.tsx` | Calendar tracking: "coming soon" placeholder. Needs a profile. |
| `/summary` | `app/summary/page.tsx` | Activity summary: "coming soon" placeholder. Needs a profile. |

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
