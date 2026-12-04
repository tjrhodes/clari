/**
 * Watches for the ways a page change starts, and takes a ghost of the
 * page just before Next.js swaps it:
 *  - a click on a link to another page of this site,
 *  - the browser's back or forward button. Next.js 16 handles these through
 *    the Navigation API and redraws before "popstate" fires, so the ghost is
 *    taken on the Navigation API's "navigate" event; "popstate" is only the
 *    fallback for browsers without that API.
 * It also remembers where the pointer last was, so a back/forward wave
 * can start from the cursor too.
 * Once the new page is on screen, wave-on-arrival.ts takes the waiting ghost.
 */
import { switchesLanguage } from "../i18n/languages";
import { takeGhostOfPage, type Ghost, type Point } from "./ghost";
import { WAIT_FOR_CONTENT_AT_MOST_MS } from "./wave-settings";

/** The ghost made for the page change that is under way, if any. */
let waitingGhost: Ghost | null = null;

/** The path of the page on screen, to tell a real page change from a #hash change. */
let pathOnScreen = "";

/**
 * How many <PageTransition />s are watching. Each language's root layout has
 * its own, and Next.js keeps a hidden one mounted for "back"; React stops a
 * hidden one's effects, and that can happen after the shown one has started.
 * The listeners are shared, so they go only when the last watcher stops.
 */
let watchers = 0;

/** Where the pointer was last seen, or null if it hasn't been seen yet. */
let lastPointer: Point | null = null;

/** Every event watched, and what to do about it. One list, used to start and to stop. */
const WATCHED_EVENTS: [string, EventListener][] = [
  ["click", ghostBeforeLinkIsFollowed as EventListener],
  ["popstate", ghostBeforeHistoryMove],
  ["pointermove", rememberPointer as EventListener],
  ["pointerdown", rememberPointer as EventListener],
];

/** The Navigation API, where the browser has it (Chrome, Edge, Brave, recent Safari and Firefox). */
type NavigationApi = EventTarget;
const browserNavigation = () => (window as Window & { navigation?: NavigationApi }).navigation;

/** Starts listening (if no one else already is). Returns a function that stops this watcher. */
export function startWatchingForPageChanges(): () => void {
  watchers += 1;
  if (watchers === 1) listenForPageChanges(true);
  let stopped = false;
  return () => {
    if (stopped) return; // stopping twice must not stop someone else's watch
    stopped = true;
    watchers -= 1;
    if (watchers === 0) listenForPageChanges(false);
  };
}

/** Adds (true) or removes (false) every listener, from the one list. */
function listenForPageChanges(listen: boolean): void {
  const change = listen ? "addEventListener" : "removeEventListener";
  WATCHED_EVENTS.forEach(([type, react]) => window[change](type, react, true));
  browserNavigation()?.[change]("navigate", ghostBeforeTraverse);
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
  if (!link) return;
  const wholeScreen = switchesLanguage(location.pathname, link.pathname);
  leaveGhostWaiting(takeGhostOfPage(whereTheClickCameFrom(click, link), wholeScreen));
}

/** Back or forward, seen through the Navigation API: fires before Next.js redraws. */
function ghostBeforeTraverse(event: Event): void {
  const navigation = event as Event & { navigationType: string; destination: { url: string } };
  const goingTo = new URL(navigation.destination.url).pathname;
  if (navigation.navigationType === "traverse" && goingTo !== location.pathname) {
    ghostFromTheCursor(switchesLanguage(location.pathname, goingTo));
  }
}

/** Back or forward in browsers without the Navigation API (the page hasn't been redrawn yet there). */
function ghostBeforeHistoryMove(): void {
  if (waitingGhost || location.pathname === pathOnScreen) return; // already ghosted, or only the #hash changed
  ghostFromTheCursor(switchesLanguage(pathOnScreen, location.pathname)); // the address has already changed here
}

/** Ghosts the page with the wave starting at the cursor (or the middle, if it's never been seen). */
function ghostFromTheCursor(wholeScreen: boolean): void {
  const middleOfScreen = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  leaveGhostWaiting(takeGhostOfPage(lastPointer ?? middleOfScreen, wholeScreen));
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
  }, WAIT_FOR_CONTENT_AT_MOST_MS);
}
