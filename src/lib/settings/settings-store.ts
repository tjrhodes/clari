/**
 * Each reader's settings. For now there's one: whether to keep the photos
 * of their letters. It is off unless they switch it on.
 */
import { database } from "../db/mongo";

export type ReaderSettings = { keepPhotos: boolean };

/** What every reader starts with: photos are not kept. */
const DEFAULT_SETTINGS: ReaderSettings = { keepPhotos: false };

type StoredSettings = ReaderSettings & { userId: string };
const settings = () => database.collection<StoredSettings>("settings");

/** The reader's settings, or the defaults if they've never changed them. */
export async function settingsOf(userId: string): Promise<ReaderSettings> {
  const saved = await settings().findOne({ userId }, { projection: { _id: 0, userId: 0 } });
  return { ...DEFAULT_SETTINGS, ...saved };
}

/** Saves a change to the reader's settings. */
export async function changeSettings(userId: string, change: Partial<ReaderSettings>): Promise<void> {
  await settings().updateOne({ userId }, { $set: change }, { upsert: true });
}

/** Forgets the reader's settings (when their account is deleted). */
export async function forgetSettingsOf(userId: string): Promise<void> {
  await settings().deleteMany({ userId });
}
