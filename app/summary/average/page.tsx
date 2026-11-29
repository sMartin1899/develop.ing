import type { Metadata } from "next";
import { ComingSoonSection, SummaryShell } from "../SummaryShell";

export const metadata: Metadata = { title: "Average activity time · Develop.ing" };

export default function AveragePage() {
  return (
    <SummaryShell>
      <ComingSoonSection title="Average activity time" />
    </SummaryShell>
  );
}
