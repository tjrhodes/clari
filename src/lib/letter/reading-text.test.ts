/** Translations replace words only, never facts, and only when they line up. */
import { describe, expect, it } from "vitest";
import type { LetterReading } from "./letter-reading";
import { textOf, withText } from "./reading-text";

const reading = {
  summary: "A fine.", actions: ["Pay it."], consequences: "It grows.", unreadable: [],
  keyDates: [{ date: "2026-12-05", kind: "deadline", label: "Pay by", sourceQuote: "entro 5 giorni", confidence: "high", countedFrom: null }],
  amounts: [{ euros: 42, kind: "to_pay", label: "Reduced fine", sourceQuote: "euro 42,00", confidence: "high" }],
  draftReply: "Spett.le Comune…", sender: "Comune di Esempio",
} as unknown as LetterReading;

describe("withText", () => {
  it("swaps the words and keeps every fact", () => {
    const italian = { ...textOf(reading), summary: "Una multa.", dateLabels: ["Paga entro"], amountLabels: ["Multa ridotta"] };
    const translated = withText(reading, italian);
    expect(translated.summary).toBe("Una multa.");
    expect(translated.keyDates[0]).toMatchObject({ date: "2026-12-05", label: "Paga entro", sourceQuote: "entro 5 giorni" });
    expect(translated.amounts[0]).toMatchObject({ euros: 42, label: "Multa ridotta" });
    expect(translated.draftReply).toBe("Spett.le Comune…");
  });
  it("ignores a translation that doesn't line up", () => {
    const broken = { ...textOf(reading), dateLabels: [] };
    expect(withText(reading, broken)).toBe(reading);
  });
});
