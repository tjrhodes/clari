/**
 * Dates, money and "how long until" in the reader's language.
 */
import { daysFromTodayTo } from "../letter/today";
import { fill, type Language } from "./languages";

/** "30 December 2026" / "30 dicembre 2026". Read as UTC so the day never shifts. */
export function longDate(date: string, language: Language): string {
  const format = new Intl.DateTimeFormat(language === "it" ? "it-IT" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return format.format(new Date(`${date}T12:00:00Z`));
}

/** "€1,234.50" / "1.234,50 €". */
export function euros(amount: number, language: Language): string {
  return new Intl.NumberFormat(language === "it" ? "it-IT" : "en-GB", { style: "currency", currency: "EUR" }).format(amount);
}

/** The phrases for "today", "in {days} days" and "{days} days ago". */
export type WhenWords = { today: string; ahead: string; passed: string };

/** How far a date is from today, in words. */
export function howFarAway(date: string, words: WhenWords): string {
  const days = daysFromTodayTo(date);
  if (days === 0) return words.today;
  return fill(days > 0 ? words.ahead : words.passed, { days: Math.abs(days) });
}
