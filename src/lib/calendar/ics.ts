/**
 * Builds an .ics calendar file for one date, which opens in Google
 * Calendar, Apple Calendar, Outlook and the rest.
 * The event lasts all day, with reminders a week and a day before.
 */

/** What goes into one calendar event. */
export type CalendarEvent = { uid: string; date: string; title: string; description: string; url: string };

/** Days before the date when the calendar should remind the reader. */
const REMIND_DAYS_BEFORE = [7, 1];

/** The whole .ics file for one event. Lines end in CRLF, as the format requires. */
export function icsFileFor(event: CalendarEvent): string {
  const day = event.date.replaceAll("-", "");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//clari//letters//EN", "BEGIN:VEVENT",
    `UID:${event.uid}`, `DTSTAMP:${utcTimestampNow()}`,
    `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${dayAfter(event.date)}`,
    `SUMMARY:${escapeText(event.title)}`, `DESCRIPTION:${escapeText(event.description)}`, `URL:${event.url}`,
    ...REMIND_DAYS_BEFORE.flatMap(reminder),
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

/** One reminder, the given number of days before the event. */
function reminder(daysBefore: number): string[] {
  return ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Reminder", `TRIGGER:-P${daysBefore}D`, "END:VALARM"];
}

/** The next day as YYYYMMDD: an all-day event ends at the start of the following day. */
function dayAfter(date: string): string {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10).replaceAll("-", "");
}

/** Now, in the format calendars expect: 20261201T153000Z. */
function utcTimestampNow(): string {
  return new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
}

/** Escapes the characters that mean something in .ics text. */
function escapeText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}
