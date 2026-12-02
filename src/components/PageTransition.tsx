/**
 * Plays the wave whenever the page changes.
 *
 * It lives in the root layout, so it stays mounted while pages change.
 * When the path changes, the new page is in the document, but its data may
 * still be loading. So the ghost of the old page (made a moment earlier)
 * stays until the new content is in, then the wave wipes it away.
 */
"use client";
import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { showWaitingOn, wipeGhostAway } from "@/lib/motion/ghost";
import { collectWaitingGhost, notePageOnScreen, startWatchingForPageChanges } from "@/lib/motion/page-change-watch";
import { whenPageIsReady } from "@/lib/motion/wait-for-page";

/** Draws nothing itself: it only starts the watch and runs the wave. */
export function PageTransition() {
  const path = usePathname();
  useEffect(() => startWatchingForPageChanges(), []);
  useLayoutEffect(() => {
    notePageOnScreen(path);
    const ghost = collectWaitingGhost();
    if (!ghost) return;
    const stopWaiting = whenPageIsReady({ onReady: () => wipeGhostAway(ghost), onSlow: () => showWaitingOn(ghost) });
    return () => { stopWaiting(); ghost.element.remove(); }; // another page change came first: this ghost is done
  }, [path]);
  return null;
}
