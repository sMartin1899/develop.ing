import type { Metadata } from "next";
import { ComingSoon } from "../components/ComingSoon";

export const metadata: Metadata = { title: "Create a profile · Develop.ing" };

export default function ProfilePage() {
  return <ComingSoon title="Create a profile" />;
}
