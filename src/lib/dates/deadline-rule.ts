/**
 * Works out a deadline from the rule a letter states, such as
 * "entro 60 giorni dalla notifica", so the date arithmetic is done by code
 * (and tested), not guessed by the model.
 *
 * The rules followed:
 *  - The start day isn't counted; counting begins the day after.
 *  - Months end on the same day number, or the month's last day if shorter.
 *  - Working days skip weekends and public holidays.
 *  - Court deadlines with the August break don't count 1 to 31 August.
 *  - A deadline to act that ends on a Sunday or public holiday moves to the
 *    next working day; for court deadlines, a Saturday moves it too.
 */
import type { DeadlineRule } from "../letter/letter-reading";
import { addDays, isInAugustCourtBreak, isPublicHoliday, isSaturday, isSunday, isWorkingDay } from "./italian-calendar";

export type { DeadlineRule };

/**
 * The date the rule leads to, as YYYY-MM-DD. A deadline to act is moved off
 * a day off; other dates (when something simply ends) are not.
 */
export function lastDayFor(rule: DeadlineRule, isDeadlineToAct = true): string {
  const end = rule.unit === "months" ? endAfterMonths(rule) : endAfterDays(rule);
  return isDeadlineToAct ? movedOffDaysOff(end, rule.courtDeadline) : end;
}

/** Counts days one by one, skipping the ones that don't count under this rule. */
function endAfterDays(rule: DeadlineRule): string {
  let day = rule.startDate;
  for (let counted = 0; counted < rule.amount; ) {
    day = addDays(day, 1);
    if (dayCounts(day, rule)) counted += 1;
  }
  return day;
}

/** Whether a day counts towards the total under this rule. */
function dayCounts(day: string, rule: DeadlineRule): boolean {
  if (rule.augustBreakApplies && isInAugustCourtBreak(day)) return false;
  return rule.unit === "working_days" ? isWorkingDay(day) : true;
}

/** Same day number `amount` months on, then any August break days added back. */
function endAfterMonths(rule: DeadlineRule): string {
  const sameDayLater = addMonths(rule.startDate, rule.amount);
  if (!rule.augustBreakApplies) return sameDayLater;
  const breakDays = augustDaysBetween(rule.startDate, sameDayLater);
  return endAfterDays({ ...rule, startDate: sameDayLater, amount: breakDays, unit: "calendar_days" });
}

/** The same day number some months later, or the last day of a shorter month. */
export function addMonths(date: string, months: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDayOfTarget = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDayOfTarget));
  return target.toISOString().slice(0, 10);
}

/** How many days after `start`, up to and including `end`, fall in an August break. */
function augustDaysBetween(start: string, end: string): number {
  let count = 0;
  for (let day = addDays(start, 1); day <= end; day = addDays(day, 1)) if (isInAugustCourtBreak(day)) count += 1;
  return count;
}

/** Moves a last day off a Sunday or holiday (and, for court deadlines, a Saturday). */
function movedOffDaysOff(day: string, courtDeadline: boolean): string {
  const isDayOff = (date: string) => isSunday(date) || isPublicHoliday(date) || (courtDeadline && isSaturday(date));
  let lastDay = day;
  while (isDayOff(lastDay)) lastDay = addDays(lastDay, 1);
  return lastDay;
}
