/**
 * Plays the wave once a new page has arrived.
 *
 * The ghost taken just before the page change is handed over here when the
 * new path is on screen. It stays over the new page until the page's content
 * is in, then the wave wipes it away.
 *
 * If the path changes again before then (the reader clicked on, or React
 * showed a kept layout and then brought it up to date), the same ghost
 * carries on waiting for the newest page. It is never simply dropped, so
 * the wave can't go missing; a newer ghost does replace it, though.
 */
import { showWaitingOn, wipeGhostAway, type Ghost } from "./ghost";
import { collectWaitingGhost } from "./page-change-watch";
import { whenPageIsReady } from "./wait-for-page";
import { WAIT_FOR_CONTENT_AT_MOST_MS } from "./wave-settings";

/** The ghost over a page that has arrived but isn't ready yet, if any. */
let ghostOverNewPage: Ghost | null = null;

/** Call each time a page is on screen. Returns a function that stops waiting (the ghost stays, for whoever calls next). */
export function waveWhenPageIsReady(): () => void {
  takeOverWaitingGhost();
  const ghost = ghostOverNewPage;
  if (!ghost) return () => {};
  return whenPageIsReady({ onReady: () => wave(ghost), onSlow: () => showWaitingOn(ghost) });
}

/** Takes the ghost made for this page change, if there is one, in place of any older one. */
function takeOverWaitingGhost(): void {
  const newGhost = collectWaitingGhost();
  if (!newGhost) return;
  ghostOverNewPage?.element.remove();
  ghostOverNewPage = newGhost;
  setTimeout(() => wave(newGhost), WAIT_FOR_CONTENT_AT_MOST_MS); // never wait longer than this, whatever happens
}

/** Wipes the ghost away, once: a ghost already waved, or replaced, is left alone. */
function wave(ghost: Ghost): void {
  if (ghostOverNewPage !== ghost) return;
  ghostOverNewPage = null;
  wipeGhostAway(ghost);
}
