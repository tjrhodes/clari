/**
 * The words of a reading that change with the reader's language: summary,
 * steps, labels, consequences. Everything else (dates, amounts, quotes from
 * the letter, the draft reply in Italian, the sender) is a fact, and facts
 * are never translated: a translation is laid over the original reading, so
 * both languages always show the same dates and amounts.
 */
import { z } from "zod";
import type { LetterReading } from "./letter-reading";

/** Just the translatable words, in the same order as in the reading. */
export const ReadingText = z.object({
  summary: z.string(),
  actions: z.array(z.string()),
  consequences: z.string(),
  dateLabels: z.array(z.string()).describe("One per key date, same order"),
  amountLabels: z.array(z.string()).describe("One per amount, same order"),
  unreadable: z.array(z.string()),
});
export type ReadingText = z.infer<typeof ReadingText>;

/** The translatable words of a reading. */
export function textOf(reading: LetterReading): ReadingText {
  return {
    summary: reading.summary,
    actions: reading.actions,
    consequences: reading.consequences,
    dateLabels: reading.keyDates.map((keyDate) => keyDate.label),
    amountLabels: reading.amounts.map((amount) => amount.label),
    unreadable: reading.unreadable,
  };
}

/** True if two sets of words have the same number of items in every list (so they line up). */
export function linesUp(a: ReadingText, b: ReadingText): boolean {
  const lists = ["actions", "dateLabels", "amountLabels", "unreadable"] as const;
  return lists.every((list) => a[list].length === b[list].length);
}

/** The reading with its words replaced by `text` (which must line up with them). */
export function withText(reading: LetterReading, text: ReadingText): LetterReading {
  if (!linesUp(textOf(reading), text)) return reading;
  return {
    ...reading,
    summary: text.summary,
    actions: text.actions,
    consequences: text.consequences,
    keyDates: reading.keyDates.map((keyDate, index) => ({ ...keyDate, label: text.dateLabels[index] })),
    amounts: reading.amounts.map((amount, index) => ({ ...amount, label: text.amountLabels[index] })),
    unreadable: text.unreadable,
  };
}
