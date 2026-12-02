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
 * After a page change, the wave waits until the new page's content is in
 * (no loading placeholder left showing). If that takes longer than this,
 * a spinner appears on the old page so the reader knows something's coming.
 */
export const SPINNER_AFTER_MS = 800;

/**
 * The longest the wave waits for content before it plays anyway.
 * Also how long a ghost waits for its page change to happen at all (a slow
 * server, or a navigation that was cancelled), before it is removed.
 */
export const WAIT_FOR_CONTENT_AT_MOST_MS = 10_000;
