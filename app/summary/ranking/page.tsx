import type { Metadata } from "next";
import { SummaryShell } from "../SummaryShell";
import { ActivityRanking } from "./ActivityRanking";

export const metadata: Metadata = { title: "Activity ranking · Develop.ing" };

export default function RankingPage() {
  return (
    <SummaryShell>
      <ActivityRanking />
    </SummaryShell>
  );
}
