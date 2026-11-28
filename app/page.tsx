import Link from "next/link";

const sections = [
  { href: "/profile", label: "Create a profile" },
  { href: "/calendar", label: "Calendar tracking" },
  { href: "/summary", label: "Activity summary" },
];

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
        {sections.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="rounded-lg bg-zinc-900 px-6 py-3 font-medium text-white transition-colors hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300 dark:focus-visible:outline-zinc-100"
          >
            {label}
          </Link>
        ))}
      </nav>
    </main>
  );
}
