/**
 * The ghost: a frozen copy of the page, laid over the screen just before
 * a page change. The real page swaps underneath it, then a wave spreading
 * from where the reader clicked wipes the ghost away, revealing the new page.
 *
 * Note: cloning copies the page's HTML, not what is drawn inside canvases.
 */
import gsap from "gsap";
import { PAGE_AREA_ATTRIBUTE, SCREEN_PART_ATTRIBUTE, pageAreaOnScreen, screenPartsOnScreen } from "./page-area";
import { WAVE } from "./wave-settings";

export type Point = { x: number; y: number };
export type Ghost = { element: HTMLElement; origin: Point };

/**
 * Copies the screen as it looks right now into a fixed overlay. Only the
 * page normally: the header, footer and tab bar stay put and the wave
 * passes under the tab bar. On a language switch everything changes, so
 * everything is copied, and the ghost goes over the tab bar too.
 * Null if motion is unwanted.
 */
export function takeGhostOfPage(origin: Point, wholeScreen: boolean): Ghost | null {
  const parts = wholeScreen ? screenPartsOnScreen() : [pageAreaOnScreen()].filter((part) => part !== null);
  if (parts.length === 0 || readerPrefersLessMotion()) return null;
  const element = document.createElement("div");
  element.className = wholeScreen ? "page-ghost covers-everything" : "page-ghost";
  element.setAttribute("aria-hidden", "true"); // screen readers skip the copy
  element.inert = true; // nothing in the copy can be clicked or focused
  element.append(...parts.map(copyWhereItSits));
  document.body.append(element);
  return { element, origin };
}

/** Clones a part of the screen and places the clone exactly where the part is. */
function copyWhereItSits(part: HTMLElement): HTMLElement {
  const whereItSits = part.getBoundingClientRect();
  const copy = part.cloneNode(true) as HTMLElement;
  copy.removeAttribute(PAGE_AREA_ATTRIBUTE); // a copy must never be taken for the real thing
  copy.removeAttribute(SCREEN_PART_ATTRIBUTE);
  copy.classList.add("page-ghost-copy");
  copy.style.top = `${whereItSits.top}px`;
  copy.style.left = `${whereItSits.left}px`;
  copy.style.width = `${whereItSits.width}px`;
  return copy;
}

/**
 * Shows a small card with a lichen spinner in the middle of the screen,
 * while the new page loads. Showing it again does nothing: one is enough.
 */
export function showWaitingOn(ghost: Ghost): void {
  if (ghost.element.querySelector(".page-ghost-waiting")) return;
  const card = document.createElement("div");
  card.className = "page-ghost-waiting";
  card.append(Object.assign(document.createElement("div"), { className: "page-ghost-spinner" }));
  ghost.element.append(card);
}

/** Spreads a circular hole from the ghost's origin until the ghost has gone. */
export function wipeGhostAway(ghost: Ghost): void {
  ghost.element.querySelector(".page-ghost-waiting")?.remove();
  const wave = { radius: 0 };
  gsap.to(wave, {
    radius: distanceToFurthestCorner(ghost.origin) + WAVE.softEdgePixels,
    duration: WAVE.seconds,
    ease: WAVE.ease,
    onUpdate: () => cutHoleInGhost(ghost, wave.radius),
    onComplete: () => ghost.element.remove(),
  });
}

/** Masks out a soft-edged circle of the given radius, showing the new page through it. */
function cutHoleInGhost(ghost: Ghost, radius: number): void {
  const { x, y } = ghost.origin;
  const clearInside = Math.max(0, radius - WAVE.softEdgePixels);
  const mask = `radial-gradient(circle at ${x}px ${y}px, transparent ${clearInside}px, black ${radius}px)`;
  ghost.element.style.maskImage = mask;
  ghost.element.style.setProperty("-webkit-mask-image", mask); // older Safari
}

/** How far the wave must travel from `point` to cover the whole screen. */
function distanceToFurthestCorner(point: Point): number {
  const across = Math.max(point.x, window.innerWidth - point.x);
  const down = Math.max(point.y, window.innerHeight - point.y);
  return Math.hypot(across, down);
}

/** True when the reader has asked their system for reduced motion. */
function readerPrefersLessMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
