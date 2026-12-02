/**
 * Finds the page area on screen: the part of the layout that holds the page
 * (the header, footer and tab bar sit outside it).
 *
 * There can be more than one: each language has its own root layout, and
 * after a language switch Next.js keeps the other one in the document,
 * hidden, ready for "back". So the page area is marked with an attribute
 * (not an id, which must be unique), and the one showing is picked.
 */

/** The attribute that marks a page area. One name, used by the layout and here. */
export const PAGE_AREA_ATTRIBUTE = "data-page-area";

/** Spread onto the element that holds the page: <div {...PAGE_AREA_MARK}>. */
export const PAGE_AREA_MARK = { [PAGE_AREA_ATTRIBUTE]: "" };

/** The page area that is showing, or null if there isn't one. */
export function pageAreaOnScreen(): HTMLElement | null {
  const pageAreas = document.querySelectorAll<HTMLElement>(`[${PAGE_AREA_ATTRIBUTE}]`);
  return Array.from(pageAreas).find(isShowing) ?? null;
}

/** True when the element is drawn (a hidden ancestor leaves it with no boxes at all). */
export function isShowing(element: HTMLElement): boolean {
  return element.getClientRects().length > 0;
}
