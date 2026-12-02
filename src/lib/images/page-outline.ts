/**
 * Where the page outline sits in the camera view, and which part of the
 * camera's picture that is, so a photo can be cropped to just the page.
 * Pure geometry, so it's easy to test.
 */

export type Box = { x: number; y: number; width: number; height: number };
export type Size = { width: number; height: number };

/** An A4 sheet held upright: height ÷ width = √2. */
const PAGE_RATIO = Math.SQRT2;

/** How much of the view the outline fills (the rest is breathing room). */
const OUTLINE_FILLS = 0.86;

/** The biggest upright A4 box that fits in the view, centred. */
export function outlineIn(view: Size): Box {
  const width = Math.min(view.width, view.height / PAGE_RATIO) * OUTLINE_FILLS;
  const height = width * PAGE_RATIO;
  return { x: (view.width - width) / 2, y: (view.height - height) / 2, width, height };
}

/**
 * The same box in the camera picture's own pixels. The video fills the view
 * like CSS `object-fit: cover`: scaled until it covers, then centred, with
 * the overflow cut off.
 */
export function boxInPicture(box: Box, view: Size, picture: Size): Box {
  const scale = Math.max(view.width / picture.width, view.height / picture.height);
  const hiddenLeft = (picture.width * scale - view.width) / 2;
  const hiddenTop = (picture.height * scale - view.height) / 2;
  return {
    x: (box.x + hiddenLeft) / scale,
    y: (box.y + hiddenTop) / scale,
    width: box.width / scale,
    height: box.height / scale,
  };
}

/** The box made a little bigger on every side (so page edges aren't clipped), kept inside the picture. */
export function withMargin(box: Box, picture: Size, margin = 0.04): Box {
  const extraX = box.width * margin, extraY = box.height * margin;
  const x = Math.max(0, box.x - extraX), y = Math.max(0, box.y - extraY);
  return { x, y, width: Math.min(picture.width - x, box.width + 2 * extraX), height: Math.min(picture.height - y, box.height + 2 * extraY) };
}
