import type { Metadata } from "next";
import { ComingSoon } from "../components/ComingSoon";

export const metadata: Metadata = { title: "Activity summary · Develop.ing" };

export default function SummaryPage() {
  return <ComingSoon title="Activity summary" />;
}
