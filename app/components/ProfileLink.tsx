"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { profileLinkLabel, useHasProfile } from "@/lib/profile";

/**
 * Link to the profile page, labelled "Create a profile" or "Edit profile"
 * depending on whether a profile exists.
 */
export function ProfileLink(props: Omit<ComponentProps<typeof Link>, "href" | "children">) {
  const { ready, hasProfile } = useHasProfile();
  return (
    <Link {...props} href="/profile">
      {/* Hidden until storage is read, so the label never flips visibly. */}
      <span className={ready ? undefined : "invisible"}>{profileLinkLabel(hasProfile)}</span>
    </Link>
  );
}
