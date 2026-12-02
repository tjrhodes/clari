/**
 * The dates coming up across the reader's open letters, soonest first.
 * Pure: it takes letters with their readings (already in the page's
 * language) and returns the list.
 */
import type { LetterReading } from "../letter/letter-reading";
import type { StoredLetter } from "./letters-store";

/** A date from one of the user's letters, with where it came from. */
export type DateAhead = LetterReading["keyDates"][number] & { letterId: string; sender: string; dateIndex: number };

/** Every date from `today` on, soonest first. */
export function datesAheadIn(letters: { letter: StoredLetter; reading: LetterReading }[], today: string): DateAhead[] {
  return letters
    .flatMap(({ letter, reading }) => reading.keyDates.map((keyDate, dateIndex) => ({
      ...keyDate, dateIndex, letterId: letter._id.toHexString(), sender: reading.sender,
    })))
    .filter((keyDate) => keyDate.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
}
