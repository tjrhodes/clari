/**
 * The deadline arithmetic, checked against dates worked out by hand.
 * Run with: npm test
 */
import { describe, expect, it } from "vitest";
import { addMonths, lastDayFor, type DeadlineRule } from "./deadline-rule";
import { isPublicHoliday } from "./italian-calendar";

/** A plain calendar-day rule, changed only where a test says so. */
const rule = (changes: Partial<DeadlineRule>): DeadlineRule => ({
  startDate: "2026-01-01", amount: 1, unit: "calendar_days", courtDeadline: false, augustBreakApplies: false, ...changes,
});

describe("public holidays", () => {
  it("knows the fixed ones and Easter Monday", () => {
    expect(isPublicHoliday("2026-12-25")).toBe(true);
    expect(isPublicHoliday("2026-04-06")).toBe(true); // Easter Monday 2026
    expect(isPublicHoliday("2027-03-29")).toBe(true); // Easter Monday 2027
    expect(isPublicHoliday("2026-04-07")).toBe(false);
  });
  it("adds San Francesco (4 October) from 2026 only", () => {
    expect(isPublicHoliday("2027-10-04")).toBe(true);
    expect(isPublicHoliday("2025-10-04")).toBe(false);
  });
});

describe("calendar days", () => {
  it("doesn't count the start day", () => {
    expect(lastDayFor(rule({ startDate: "2020-04-09", amount: 30 }))).toBe("2020-05-09");
    expect(lastDayFor(rule({ startDate: "2020-04-09", amount: 60 }))).toBe("2020-06-08");
  });
  it("moves a last day off a Sunday or a holiday", () => {
    expect(lastDayFor(rule({ startDate: "2026-11-02", amount: 6 }))).toBe("2026-11-09"); // Sun 8 Nov → Mon
    expect(lastDayFor(rule({ startDate: "2026-12-15", amount: 10 }))).toBe("2026-12-28"); // 25 Dec → 26 Dec (holiday) → Sun 27 → Mon 28
  });
  it("keeps a Saturday, except for court deadlines", () => {
    expect(lastDayFor(rule({ startDate: "2026-06-30", amount: 60 }))).toBe("2026-08-29");
    expect(lastDayFor(rule({ startDate: "2026-06-30", amount: 60, courtDeadline: true }))).toBe("2026-08-31");
  });
  it("skips 1-31 August when the court break applies", () => {
    const appeal = rule({ startDate: "2026-07-20", amount: 30, courtDeadline: true, augustBreakApplies: true });
    expect(lastDayFor(appeal)).toBe("2026-09-21"); // 11 days in July + 19 in September = Sat 19 Sep → Mon 21
  });
});

describe("working days", () => {
  it("skips weekends and holidays", () => {
    expect(lastDayFor(rule({ startDate: "2026-12-18", amount: 10, unit: "working_days" }))).toBe("2027-01-05");
  });
});

describe("months", () => {
  it("lands on the same day number", () => {
    expect(lastDayFor(rule({ startDate: "2026-06-30", amount: 6, unit: "months", courtDeadline: true }))).toBe("2026-12-30");
  });
  it("uses the last day of a shorter month", () => {
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29");
  });
  it("adds the August break's 31 days back when it applies", () => {
    expect(lastDayFor(rule({ startDate: "2026-06-15", amount: 6, unit: "months", courtDeadline: true, augustBreakApplies: true }))).toBe("2027-01-15");
  });
});
