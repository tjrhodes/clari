/**
 * Watches for the two ways a page change starts, and takes a ghost of the
 * page just before Next.js swaps it:
 *  - a click on a link to another page of this site,
 *  - the browser's back or forward button (a "popstate" event).
 * Both listeners use the capture phase, so they run before Next.js reacts.
 * It also remembers where the pointer last was, so a back/forward wave
 * can start from the cursor too.
 * <PageTransition /> then collects the waiting ghost once the new page is in.
 */
import { takeGhostOfPage, type Ghost, type Point } from "./ghost";
import { GHOST_GIVES_UP_AFTER_MS } from "./wave-settings";

/** The ghost made for the page change that is under way, if any. */
let waitingGhost: Ghost | null = null;

/** The path of the page on screen, to tell a real page change from a #hash change. */
let pathOnScreen = "";

/** Where the pointer was last seen, or null if it hasn't been seen yet. */
let lastPointer: Point | null = null;

/** Every event watched, and what to do about it. One list, used to start and to stop. */
const WATCHED_EVENTS: [string, EventListener][] = [
  ["click", ghostBeforeLinkIsFollowed as EventListener],
  ["popstate", ghostBeforeHistoryMove],
  ["pointermove", rememberPointer as EventListener],
  ["pointerdown", rememberPointer as EventListener],
];

/** Starts listening. Returns a function that stops listening again. */
export function startWatchingForPageChanges(): () => void {
  WATCHED_EVENTS.forEach(([type, react]) => window.addEventListener(type, react, true));
  return () => WATCHED_EVENTS.forEach(([type, react]) => window.removeEventListener(type, react, true));
}

/** Keeps the pointer's latest position. If it left the window (say, for the browser's back button), this is where it left. */
function rememberPointer(pointer: PointerEvent): void {
  lastPointer = { x: pointer.clientX, y: pointer.clientY };
}

/** Called once a page is on screen, with its path. */
export function notePageOnScreen(path: string): void {
  pathOnScreen = path;
}

/** Hands over the waiting ghost (if any) to be wiped away. */
export function collectWaitingGhost(): Ghost | null {
  const ghost = waitingGhost;
  waitingGhost = null;
  return ghost;
}

/** A click: if it will take us to another page, ghost the page, starting the wave at the click. */
function ghostBeforeLinkIsFollowed(click: MouseEvent): void {
  const link = linkToAnotherPage(click);
  if (link) leaveGhostWaiting(takeGhostOfPage(whereTheClickCameFrom(click, link)));
}

/** Back or forward: ghost the page, starting the wave from the cursor (or the middle, if it's never been seen). */
function ghostBeforeHistoryMove(): void {
  if (location.pathname === pathOnScreen) return; // only the #hash changed
  const middleOfScreen = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  leaveGhostWaiting(takeGhostOfPage(lastPointer ?? middleOfScreen));
}

/** The link clicked, if it is a plain click on a link to another page of this site. */
function linkToAnotherPage(click: MouseEvent): HTMLAnchorElement | null {
  const withModifier = click.metaKey || click.ctrlKey || click.shiftKey || click.altKey;
  if (click.defaultPrevented || click.button !== 0 || withModifier) return null;
  const link = (click.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
  if (!link || link.target || link.hasAttribute("download")) return null;
  const staysOnThisSite = link.origin === location.origin;
  return staysOnThisSite && link.pathname !== location.pathname ? link : null;
}

/** The pointer position, or the link's middle when it was "clicked" with the keyboard. */
function whereTheClickCameFrom(click: MouseEvent, link: HTMLElement): Point {
  if (click.detail > 0) return { x: click.clientX, y: click.clientY };
  const box = link.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

/** Keeps the new ghost for <PageTransition />, and removes it if no page change comes. */
function leaveGhostWaiting(ghost: Ghost | null): void {
  waitingGhost?.element.remove();
  waitingGhost = ghost;
  setTimeout(() => {
    if (ghost && waitingGhost === ghost) collectWaitingGhost()?.element.remove();
  }, GHOST_GIVES_UP_AFTER_MS);
}
