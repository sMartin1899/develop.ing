import type { Metadata } from "next";
import { SummaryShell } from "../SummaryShell";
import { AverageActivityTime } from "./AverageActivityTime";

export const metadata: Metadata = { title: "Average activity time · Develop.ing" };

export default function AveragePage() {
  return (
    <SummaryShell>
      <AverageActivityTime />
    </SummaryShell>
  );
}
