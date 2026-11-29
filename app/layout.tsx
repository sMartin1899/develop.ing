import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { ProfileLink } from "./components/ProfileLink";
import { ProfileRequiredLink } from "./components/ProfileRequired";
import { StorageControls } from "./components/StorageControls";
import { WelcomeDialog } from "./components/WelcomeDialog";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Develop.ing",
  description: "Track your habits and better yourself",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <nav className="flex flex-wrap items-center gap-6 px-6 py-4">
          <Link href="/">Home</Link>
          {/* Says "Create a profile", or "Edit profile" once one exists. */}
          <ProfileLink />
          {/* Without a profile these show the "create a profile first" message. */}
          <ProfileRequiredLink href="/calendar">Calendar tracking</ProfileRequiredLink>
          <ProfileRequiredLink href="/summary">Activity summary</ProfileRequiredLink>
        </nav>
        {children}
        {/* Bottom line: data protection status and "Backup options" (export/import window). */}
        <StorageControls />
        <WelcomeDialog />
      </body>
    </html>
  );
}
