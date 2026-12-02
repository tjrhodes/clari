/**
 * Waits until a newly shown page has its content: no loading placeholder
 * ([data-page-loading]) left showing in the page area. Pages that keep their
 * data inside <Suspense fallback={<Loading />}> show one until the data is in.
 *
 * It watches the page with a MutationObserver, so it reacts the moment the
 * placeholder is replaced; no polling and no guessing how long to wait.
 */
import { isShowing, pageAreaOnScreen } from "./page-area";
import { SPINNER_AFTER_MS, WAIT_FOR_CONTENT_AT_MOST_MS } from "./wave-settings";

type WhenReady = { onReady: () => void; onSlow: () => void };

/** Calls onReady once the page is ready (and onSlow if it's taking a while). Returns a function that stops waiting. */
export function whenPageIsReady({ onReady, onSlow }: WhenReady): () => void {
  const pageArea = pageAreaOnScreen();
  if (!pageArea || !stillLoading(pageArea)) return finishNow(onReady);
  const finish = () => { stopAll(); onReady(); };
  const watcher = new MutationObserver(() => { if (!stillLoading(pageArea)) finish(); });
  watcher.observe(pageArea, { childList: true, subtree: true });
  const slowTimer = setTimeout(onSlow, SPINNER_AFTER_MS);
  const giveUpTimer = setTimeout(finish, WAIT_FOR_CONTENT_AT_MOST_MS);
  const stopAll = () => { watcher.disconnect(); clearTimeout(slowTimer); clearTimeout(giveUpTimer); };
  return stopAll;
}

/** Ready straight away: nothing to stop later. */
function finishNow(onReady: () => void): () => void {
  onReady();
  return () => {};
}

/** True while a loading placeholder is showing. (Pages kept hidden for "back" don't count.) */
function stillLoading(pageArea: HTMLElement): boolean {
  return Array.from(pageArea.querySelectorAll<HTMLElement>("[data-page-loading]")).some(isShowing);
}
