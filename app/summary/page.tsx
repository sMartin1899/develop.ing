import type { Metadata } from "next";
import { ComingSoon } from "../components/ComingSoon";
import { RequireProfile } from "../components/ProfileRequired";

export const metadata: Metadata = { title: "Activity summary · Develop.ing" };

export default function SummaryPage() {
  return (
    <RequireProfile>
      <ComingSoon title="Activity summary" />
    </RequireProfile>
  );
}
