"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Links from before the welcome page pointed at sections of the old home on "/": they open where that content is now. */
const MOVED: Record<string, string> = { "#programming": "/programming", "#pc-builder": "/home#pc-builder" };

export function OldAnchorForward() {
  const router = useRouter();
  useEffect(() => {
    const target = MOVED[window.location.hash];
    if (target) router.replace(target);
  }, [router]);
  return null;
}
