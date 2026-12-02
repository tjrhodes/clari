/**
 * Every number behind the page-change wave, in one place.
 * Same feel as the wave on tomrhodes.it (Config.wave in the site's Haxe code).
 */
export const WAVE = {
  /** How long the wave takes to sweep the whole screen, on any screen size. */
  seconds: 1.5,
  /** Fast start, gentle finish. */
  ease: "power2.out",
  /** How wide the soft band at the wave's edge is, in pixels. */
  softEdgePixels: 160,
} as const;

/**
 * If a ghost is made but no page change follows (a navigation that was
 * cancelled or failed), it is removed after this long so it can't get stuck.
 */
export const GHOST_GIVES_UP_AFTER_MS = 4000;

/**
 * After a page change, the wave waits until the new page's content is in
 * (no loading placeholder left showing). If that takes longer than this,
 * a spinner appears on the old page so the reader knows something's coming.
 */
export const SPINNER_AFTER_MS = 400;

/** The longest the wave waits for content before it plays anyway. */
export const WAIT_FOR_CONTENT_AT_MOST_MS = 10_000;
