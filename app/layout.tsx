import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import { ProfileLink } from "./components/ProfileLink";
import { ProfileRequiredLink } from "./components/ProfileRequired";
import { StorageControls } from "./components/StorageControls";
import { WelcomeDialog } from "./components/WelcomeDialog";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Develop.ing",
  description: "Track your habits and better yourself",
};

const navLink =
  "rounded-md px-3 py-1.5 text-sm font-medium text-ink/80 transition-colors hover:bg-sage-100 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean-600";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-cream text-ink">
        <header className="border-b border-line bg-paper/80">
          <nav className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-1 px-4 py-3 sm:px-6">
            <Link href="/" className={`${navLink} flex items-center gap-1.5`}>
              <SproutIcon />
              Home
            </Link>
            {/* Says "Create a profile", or "Edit profile" once one exists. */}
            <ProfileLink className={navLink} />
            {/* Without a profile these show the "create a profile first" message. */}
            <ProfileRequiredLink href="/calendar" className={navLink}>
              Calendar tracking
            </ProfileRequiredLink>
            <ProfileRequiredLink href="/summary" className={navLink}>
              Activity summary
            </ProfileRequiredLink>
          </nav>
        </header>
        {children}
        {/* Bottom line: data protection status and "Backup options" (export/import window). */}
        <StorageControls />
        <WelcomeDialog />
      </body>
    </html>
  );
}

/** Small sprout mark used next to "Home". */
function SproutIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="size-4 text-sage-600"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 17V9" />
      <path d="M10 10C10 6.5 7.5 4.5 4 4.5c0 3.5 2.5 5.5 6 5.5Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M10 12c0-3 2.2-5 5.5-5 0 3-2.2 5-5.5 5Z" fill="currentColor" fillOpacity="0.25" />
    </svg>
  );
}
