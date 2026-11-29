import type { Metadata } from "next";
import { SummaryShell } from "../SummaryShell";

export const metadata: Metadata = { title: "Average activity time · Develop.ing" };

export default function AveragePage() {
  return <SummaryShell title="Average activity time" />;
}
