import type { Metadata } from "next";
import { NotFoundMessage } from "./components/NotFoundMessage";

export const metadata: Metadata = { title: "Page not found · Develop.ing" };

/**
 * Shown for any address the app doesn't have (and wherever `notFound()` is
 * called). It renders inside the root layout, so the top bar and bottom line
 * stay. Kept as a Server Component with plain links, because Next.js sends
 * this file with every page.
 */
export default function NotFound() {
  return <NotFoundMessage />;
}
