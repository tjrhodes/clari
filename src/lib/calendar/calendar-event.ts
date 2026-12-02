/**
 * The calendar event for one date in a letter, built once and used both
 * for the .ics download and for Google Calendar.
 */
import type { StoredLetter } from "../letters/letters-store";

/** What goes into one calendar event. */
export type CalendarEvent = { uid: string; date: string; title: string; description: string; url: string };

/** Days before the date when the calendar should remind the reader. */
export const REMIND_DAYS_BEFORE = [7, 1];

/** The event for date number `index` of a letter, or null if there's no such date. */
export function calendarEventFor(letter: StoredLetter, index: number, siteAddress: string): CalendarEvent | null {
  const keyDate = letter.reading.keyDates[index];
  if (!keyDate) return null;
  const letterId = letter._id.toHexString();
  const url = new URL(`/${letter.language}/letters/${letterId}`, siteAddress).toString();
  return {
    uid: `${letterId}-${index}@clari`,
    date: keyDate.date,
    url,
    title: `${keyDate.label} (${letter.reading.sender})`,
    description: `${keyDate.sourceQuote}\n\n${url}`,
  };
}
