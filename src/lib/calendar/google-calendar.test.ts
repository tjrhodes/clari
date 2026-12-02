/** The Google event clari builds for a date. */
import { describe, expect, it, vi } from "vitest";

vi.mock("../auth/auth", () => ({ auth: {} })); // the builder needs no sign-in
const { googleEventFor } = await import("./google-calendar");

describe("googleEventFor", () => {
  const event = { uid: "x", date: "2026-12-30", title: "Appeal deadline (INPS)", description: "quote", url: "https://clari.tomrhodes.it/en/letters/x" };
  it("is an all-day event ending the next day", () => {
    expect(googleEventFor(event).start).toEqual({ date: "2026-12-30" });
    expect(googleEventFor(event).end).toEqual({ date: "2026-12-31" });
  });
  it("reminds at 9:00 a week and a day before", () => {
    const minutes = googleEventFor(event).reminders.overrides.map((reminder) => reminder.minutes);
    expect(minutes).toEqual([7 * 1440 - 540, 1440 - 540]);
  });
});
