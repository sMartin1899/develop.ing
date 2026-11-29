import type { Metadata } from "next";
import { SummaryShell } from "../SummaryShell";

export const metadata: Metadata = { title: "Activity advice · Develop.ing" };

export default function AdvicePage() {
  return <SummaryShell title="Activity advice" />;
}
