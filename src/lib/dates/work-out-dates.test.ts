/** Checks that counted dates are recomputed, and other dates are left alone. */
import { describe, expect, it } from "vitest";
import type { LetterReading } from "../letter/letter-reading";
import { withDatesWorkedOut } from "./work-out-dates";

const keyDate = (changes: Partial<LetterReading["keyDates"][number]>): LetterReading["keyDates"][number] => ({
  date: "2000-01-01", countedFrom: null, kind: "deadline", label: "", sourceQuote: "", confidence: "high", ...changes,
});
const readingWith = (keyDates: LetterReading["keyDates"]) => ({ keyDates }) as LetterReading;

describe("withDatesWorkedOut", () => {
  const sixMonths = { startDate: "2026-06-30", amount: 6, unit: "months", courtDeadline: true, augustBreakApplies: false } as const;
  it("replaces Claude's date with clari's when there's a rule", () => {
    const [worked] = withDatesWorkedOut(readingWith([keyDate({ date: "2026-12-31", countedFrom: sixMonths })])).keyDates;
    expect(worked.date).toBe("2026-12-30");
  });
  it("leaves dates without a rule alone", () => {
    const [kept] = withDatesWorkedOut(readingWith([keyDate({ date: "2026-07-20", kind: "appointment" })])).keyDates;
    expect(kept.date).toBe("2026-07-20");
  });
  it("doesn't move an end date off a holiday (only deadlines to act move)", () => {
    const fortyFiveDays = { startDate: "2025-09-17", amount: 45, unit: "calendar_days", courtDeadline: false, augustBreakApplies: false } as const;
    const [ends] = withDatesWorkedOut(readingWith([keyDate({ kind: "ends", countedFrom: fortyFiveDays })])).keyDates;
    expect(ends.date).toBe("2025-11-01"); // 1 November is a holiday, but this isn't a deadline to act
  });
});
