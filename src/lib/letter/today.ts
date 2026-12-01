/**
 * Today's date where clari's readers are: Italy.
 * Claude is told this date so it can say which deadlines have passed.
 */

/** Today in Italy as YYYY-MM-DD (the Swedish locale happens to write dates that way). */
export function todayInItaly(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
}

/** Whole days from `today` to `date` (both YYYY-MM-DD). Negative once the date has passed. */
export function daysFromTodayTo(date: string, today: string = todayInItaly()): number {
  const MILLISECONDS_IN_A_DAY = 86_400_000;
  return Math.round((Date.parse(date) - Date.parse(today)) / MILLISECONDS_IN_A_DAY);
}
