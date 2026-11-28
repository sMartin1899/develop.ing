import Link from "next/link";
import { ProfileRequiredLink } from "./components/ProfileRequired";

const buttonClass =
  "rounded-lg bg-zinc-900 px-6 py-3 font-medium text-white transition-colors hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300 dark:focus-visible:outline-zinc-100";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-32 text-center">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
        Develop.ing
      </h1>
      <h2 className="text-lg text-zinc-600 sm:text-xl dark:text-zinc-400">
        Track your habits and better yourself
      </h2>
      <nav
        aria-label="Main sections"
        className="mt-6 flex w-full max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center"
      >
        <Link href="/profile" className={buttonClass}>
          Create a profile
        </Link>
        {/* These two need a profile: without one they show a message instead. */}
        <ProfileRequiredLink href="/calendar" className={buttonClass}>
          Calendar tracking
        </ProfileRequiredLink>
        <ProfileRequiredLink href="/summary" className={buttonClass}>
          Activity summary
        </ProfileRequiredLink>
      </nav>
    </main>
  );
}
