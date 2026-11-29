import type { Metadata } from "next";
import { ComingSoonSection, SummaryShell } from "../SummaryShell";

export const metadata: Metadata = { title: "Activity advice · Develop.ing" };

export default function AdvicePage() {
  return (
    <SummaryShell>
      <ComingSoonSection title="Activity advice" />
    </SummaryShell>
  );
}
