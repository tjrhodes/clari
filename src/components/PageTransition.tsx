/**
 * Plays the wave whenever the page changes.
 *
 * It lives in the root layout, so it stays mounted while pages change.
 * When the path changes, the new page is already in the document, so the
 * ghost of the old page (made a moment earlier) can be wiped away.
 */
"use client";
import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { wipeGhostAway } from "@/lib/motion/ghost";
import { collectWaitingGhost, notePageOnScreen, startWatchingForPageChanges } from "@/lib/motion/page-change-watch";

/** Draws nothing itself: it only starts the watch and runs the wave. */
export function PageTransition() {
  const path = usePathname();
  useEffect(() => startWatchingForPageChanges(), []);
  useLayoutEffect(() => {
    notePageOnScreen(path);
    const ghost = collectWaitingGhost();
    if (ghost) wipeGhostAway(ghost);
  }, [path]);
  return null;
}
