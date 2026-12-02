/**
 * Deletes everything clari holds about a reader: letters, readings,
 * Claude-call records, kept photos, settings, sign-in sessions, the link to
 * their Google account, and the account itself. Nothing is kept.
 */
import { auth } from "../auth/auth";
import { forgetPhotos } from "../letters/photo-store";
import { calendarTokenFor, removeFromGoogleCalendar } from "../calendar/google-calendar";
import { deleteAllLettersOf, deleteLetter, letterOf } from "../letters/letters-store";
import { forgetSettingsOf } from "../settings/settings-store";

/** Deletes the reader's data, then their account. */
export async function deleteEverythingFor(userId: string): Promise<void> {
  await deleteAllLettersOf(userId);
  await forgetPhotos(userId);
  await forgetSettingsOf(userId);
  const { internalAdapter } = await auth.$context;
  await internalAdapter.deleteUserSessions(userId);
  await internalAdapter.deleteAccounts(userId);
  await internalAdapter.deleteUser(userId);
}

/** Deletes one letter: its reading, its Claude-call record, its kept photos and its calendar events. */
export async function deleteOneLetter(userId: string, letterId: string): Promise<void> {
  await removeItsCalendarEvents(userId, letterId);
  await deleteLetter(userId, letterId);
  await forgetPhotos(userId, letterId);
}

/** Takes the letter's dates back out of Google Calendar. Best effort: a failure never stops the delete. */
async function removeItsCalendarEvents(userId: string, letterId: string): Promise<void> {
  const eventIds = Object.values((await letterOf(userId, letterId))?.googleEventIds ?? {});
  const token = eventIds.length ? await calendarTokenFor(userId).catch(() => null) : null;
  if (!token) return;
  await Promise.allSettled(eventIds.map((eventId) => removeFromGoogleCalendar(token, eventId)));
}
