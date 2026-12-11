/**
 * Dates, money and "how long until" in the reader's language.
 */
import { daysFromTodayTo } from "../letter/today";
import { fill, type Language } from "./languages";

/** The locale for each language: British English (day before month), and Italian. */
const localeOf = (language: Language) => (language === "it" ? "it-IT" : "en-GB");

/** A "YYYY-MM-DD" date at midday UTC, so the day never shifts in any time zone. */
const middayOf = (date: string) => new Date(`${date}T12:00:00Z`);

/** "30 December 2026" / "30 dicembre 2026". */
export function longDate(date: string, language: Language): string {
  const format = new Intl.DateTimeFormat(localeOf(language), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return format.format(middayOf(date));
}

/** The day and short month for a calendar tile: { day: "30", month: "Dec" } / { day: "30", month: "dic" }. */
export function calendarTile(date: string, language: Language): { day: string; month: string } {
  const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(localeOf(language), { ...options, timeZone: "UTC" }).format(middayOf(date));
  return { day: part({ day: "numeric" }), month: part({ month: "short" }).replace(".", "") };
}

/** "€1,234.50" / "1.234,50 €". */
export function euros(amount: number, language: Language): string {
  return new Intl.NumberFormat(localeOf(language), { style: "currency", currency: "EUR" }).format(amount);
}

/** The phrases for "today", "in {days} days" and "{days} days ago". */
export type WhenWords = { today: string; ahead: string; passed: string };

/** How far a date is from today, in words. */
export function howFarAway(date: string, words: WhenWords): string {
  const days = daysFromTodayTo(date);
  if (days === 0) return words.today;
  return fill(days > 0 ? words.ahead : words.passed, { days: Math.abs(days) });
}
