/**
 * Adding a letter's dates to the reader's Google Calendar (their main
 * calendar). clari only asks for calendar access the first time a reader
 * adds a date; until then it can't touch their calendar at all.
 */
import { auth } from "../auth/auth";
import { REMIND_DAYS_BEFORE, type CalendarEvent } from "./calendar-event";
import { addDays } from "../dates/italian-calendar";

import { CALENDAR_SCOPE } from "./calendar-scope";

const EVENTS_ADDRESS = "https://www.googleapis.com/calendar/v3/calendars/primary/events";

/** The reader's Google account record, if they signed in with Google. */
async function googleAccountOf(userId: string) {
  const { internalAdapter } = await auth.$context;
  return (await internalAdapter.findAccounts(userId)).find((account) => account.providerId === "google");
}

/** A Google access token that may manage calendar events, or null if the reader hasn't allowed it. */
export async function calendarTokenFor(userId: string): Promise<string | null> {
  const account = await googleAccountOf(userId);
  if (!account?.scope?.split(/[ ,]/).includes(CALENDAR_SCOPE)) return null;
  const { accessToken } = await auth.api.getAccessToken({ body: { accountId: account.id, userId } });
  return accessToken ?? null;
}

/** Adds the event, or updates it if it was added before. Returns Google's id for it. */
export async function saveToGoogleCalendar(token: string, event: CalendarEvent, existingId?: string): Promise<string> {
  const address = existingId ? `${EVENTS_ADDRESS}/${encodeURIComponent(existingId)}` : EVENTS_ADDRESS;
  const response = await fetch(address, {
    method: existingId ? "PUT" : "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(googleEventFor(event)),
  });
  if (!response.ok) throw new Error(`Google Calendar said ${response.status}: ${await response.text()}`);
  return (await response.json()).id;
}

/** Removes an event clari added. Missing events are fine (the reader may have deleted it). */
export async function removeFromGoogleCalendar(token: string, eventId: string): Promise<void> {
  const response = await fetch(`${EVENTS_ADDRESS}/${encodeURIComponent(eventId)}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok && response.status !== 404 && response.status !== 410) throw new Error(`Google Calendar said ${response.status}`);
}

/** The event in Google's format: all day, with pop-up reminders at 9:00 a week and a day before. */
export function googleEventFor(event: CalendarEvent) {
  const MINUTES_IN_A_DAY = 24 * 60, NINE_IN_THE_MORNING = 9 * 60;
  return {
    summary: event.title,
    description: event.description,
    start: { date: event.date },
    end: { date: addDays(event.date, 1) }, // all-day events end the next day
    source: { title: "clari", url: event.url },
    reminders: { useDefault: false, overrides: REMIND_DAYS_BEFORE.map((days) => ({ method: "popup", minutes: days * MINUTES_IN_A_DAY - NINE_IN_THE_MORNING })) },
  };
}
