/**
 * Days in the Italian calendar: weekends, national public holidays and the
 * August court break. All dates are "YYYY-MM-DD" strings, handled in UTC
 * so a day never shifts because of time zones or summer time.
 */

/** Fixed-date national holidays, as "MM-DD" (L. 260/1949; 4 October from 2026, L. 151/2025). */
const FIXED_HOLIDAYS = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "12-08", "12-25", "12-26"];

/** San Francesco (4 October) became a national holiday again from this year. */
const SAN_FRANCESCO_FROM_YEAR = 2026;

/** The day after (or `days` after) a date. Negative days go back. */
export function addDays(date: string, days: number): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

/** 0 = Sunday … 6 = Saturday. */
function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export const isSunday = (date: string) => weekdayOf(date) === 0;
export const isSaturday = (date: string) => weekdayOf(date) === 6;

/** True for Italy's national public holidays, Easter Monday included. */
export function isPublicHoliday(date: string): boolean {
  const year = Number(date.slice(0, 4));
  const monthAndDay = date.slice(5);
  if (FIXED_HOLIDAYS.includes(monthAndDay)) return true;
  if (monthAndDay === "10-04" && year >= SAN_FRANCESCO_FROM_YEAR) return true;
  return date === addDays(easterSunday(year), 1);
}

/** A normal working day: not a weekend, not a public holiday. */
export function isWorkingDay(date: string): boolean {
  return !isSunday(date) && !isSaturday(date) && !isPublicHoliday(date);
}

/** True from 1 to 31 August: the court break (sospensione feriale, L. 742/1969). */
export function isInAugustCourtBreak(date: string): boolean {
  return date.slice(5, 7) === "08";
}

/** Easter Sunday for a year (the "anonymous Gregorian" algorithm). */
function easterSunday(year: number): string {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
