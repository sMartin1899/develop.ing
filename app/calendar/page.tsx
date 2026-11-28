import type { Metadata } from "next";
import { ComingSoon } from "../components/ComingSoon";
import { RequireProfile } from "../components/ProfileRequired";

export const metadata: Metadata = { title: "Calendar tracking · Develop.ing" };

export default function CalendarPage() {
  return (
    <RequireProfile>
      <ComingSoon title="Calendar tracking" />
    </RequireProfile>
  );
}
