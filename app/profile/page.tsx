import type { Metadata } from "next";
import { ProfileForm } from "./ProfileForm";

// The server can't tell whether a profile exists (it's saved in the browser),
// so the tab title stays neutral.
export const metadata: Metadata = { title: "Profile · Develop.ing" };

export default function ProfilePage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-12">
      <ProfileForm />
    </main>
  );
}
