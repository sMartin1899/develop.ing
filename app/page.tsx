import { ProfileLink } from "./components/ProfileLink";
import { ProfileRequiredLink } from "./components/ProfileRequired";

// Section buttons look like the habit cards in the design: a paper card with
// a coloured ring on the left (sage, ocean, sand) and the label.
const card =
  "flex items-center gap-3 rounded-lg border border-line bg-paper px-4 py-3.5 text-left font-medium text-ink shadow-sm transition-colors before:size-5 before:shrink-0 before:rounded-full before:border-[5px] before:content-[''] hover:border-sage-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean-600";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-20 text-center">
      <ProgressRing />
      <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">Develop.ing</h1>
      <h2 className="text-lg text-muted sm:text-xl">Track your habits and better yourself</h2>
      <nav
        aria-label="Main sections"
        className="mt-6 grid w-full max-w-sm gap-3 sm:max-w-2xl sm:grid-cols-3"
      >
        <ProfileLink className={`${card} before:border-sage-500`} />
        {/* These two need a profile: without one they show a message instead. */}
        <ProfileRequiredLink href="/calendar" className={`${card} before:border-ocean-500`}>
          Calendar tracking
        </ProfileRequiredLink>
        <ProfileRequiredLink href="/summary" className={`${card} before:border-sand-400`}>
          Activity summary
        </ProfileRequiredLink>
      </nav>
    </main>
  );
}

/** Decorative ring above the title, echoing the progress rings in the design. */
function ProgressRing() {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" className="mb-2 size-24 sm:size-28">
      <circle cx="60" cy="60" r="48" fill="none" strokeWidth="12" className="stroke-sage-100" />
      <circle
        cx="60"
        cy="60"
        r="48"
        fill="none"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray="211 302"
        transform="rotate(-90 60 60)"
        className="stroke-sage-500"
      />
      <circle cx="60" cy="60" r="30" className="fill-paper" />
      <path
        d="M60 72V56M60 58c0-6-4.5-9.5-10.5-9.5 0 6 4.5 9.5 10.5 9.5Zm0 4c0-5 3.8-8.5 9.5-8.5 0 5-3.8 8.5-9.5 8.5Z"
        fill="none"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-sage-600"
      />
    </svg>
  );
}
