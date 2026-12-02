/**
 * Deletes everything clari holds about a reader: letters, readings,
 * Claude-call records, kept photos, settings, sign-in sessions, the link to
 * their Google account, and the account itself. Nothing is kept.
 */
import { auth } from "../auth/auth";
import { forgetPhotos } from "../letters/photo-store";
import { deleteAllLettersOf, deleteLetter } from "../letters/letters-store";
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

/** Deletes one letter: its reading, its Claude-call record and its kept photos. */
export async function deleteOneLetter(userId: string, letterId: string): Promise<void> {
  await deleteLetter(userId, letterId);
  await forgetPhotos(userId, letterId);
}
