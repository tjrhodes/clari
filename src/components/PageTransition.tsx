/**
 * Plays the wave whenever the page changes.
 *
 * It lives in the root layout, so it stays mounted while pages change.
 * When the path changes, the new page is in the document, but its data may
 * still be loading. So the ghost of the old page (made a moment earlier)
 * stays until the new content is in, then the wave wipes it away.
 *
 * Each language has its own root layout, so there are two of these once the
 * language has been switched; the hidden one's effects are stopped by React.
 */
"use client";
import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { notePageOnScreen, startWatchingForPageChanges } from "@/lib/motion/page-change-watch";
import { waveWhenPageIsReady } from "@/lib/motion/wave-on-arrival";

/** Draws nothing itself: it only starts the watch and runs the wave. */
export function PageTransition() {
  const path = usePathname();
  useEffect(() => startWatchingForPageChanges(), []);
  useLayoutEffect(() => {
    notePageOnScreen(path);
    return waveWhenPageIsReady(); // its clean-up only stops waiting: the ghost carries on to the next page
  }, [path]);
  return null;
}
