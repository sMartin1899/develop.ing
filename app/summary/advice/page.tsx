import type { Metadata } from "next";
import { SummaryShell } from "../SummaryShell";
import { ActivityAdvice } from "./ActivityAdvice";

export const metadata: Metadata = { title: "Activity advice · Develop.ing" };

export default function AdvicePage() {
  return (
    <SummaryShell>
      <ActivityAdvice />
    </SummaryShell>
  );
}
