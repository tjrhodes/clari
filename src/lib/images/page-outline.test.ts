/** The outline's geometry, checked with easy numbers. */
import { describe, expect, it } from "vitest";
import { boxInPicture, outlineIn, withMargin } from "./page-outline";

describe("outlineIn", () => {
  it("is an upright A4 box, centred", () => {
    const box = outlineIn({ width: 400, height: 800 });
    expect(box.height / box.width).toBeCloseTo(Math.SQRT2);
    expect(box.x + box.width / 2).toBeCloseTo(200);
    expect(box.y + box.height / 2).toBeCloseTo(400);
  });
});

describe("boxInPicture", () => {
  it("maps through object-fit: cover", () => {
    // A 1000×1000 picture shown in a 500×250 view: scaled by 0.5, 125 px hidden top and bottom.
    const box = boxInPicture({ x: 0, y: 0, width: 500, height: 250 }, { width: 500, height: 250 }, { width: 1000, height: 1000 });
    expect(box).toEqual({ x: 0, y: 250, width: 1000, height: 500 });
  });
});

describe("withMargin", () => {
  it("grows the box but stays inside the picture", () => {
    const box = withMargin({ x: 0, y: 10, width: 100, height: 100 }, { width: 100, height: 200 }, 0.1);
    expect(box).toEqual({ x: 0, y: 0, width: 100, height: 120 });
  });
});
