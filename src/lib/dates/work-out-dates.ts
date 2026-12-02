/**
 * Replaces Claude's arithmetic with clari's: every date the letter states
 * as a count ("entro 60 giorni dalla notifica") is worked out in code.
 */
import type { LetterReading } from "../letter/letter-reading";
import { lastDayFor } from "./deadline-rule";

/** The reading, with every counted date recomputed from its rule. */
export function withDatesWorkedOut(reading: LetterReading): LetterReading {
  const keyDates = reading.keyDates.map((keyDate) =>
    keyDate.countedFrom ? { ...keyDate, date: lastDayFor(keyDate.countedFrom, keyDate.kind === "deadline") } : keyDate,
  );
  return { ...reading, keyDates };
}
