/**
 * Saving and finding letters in MongoDB.
 *
 * A letter's dates live inside its reading, so there is only one copy of
 * each date (one source of truth). The deadlines list is worked out from
 * the letters each time it's shown.
 * Every function takes the user's id, so nobody can reach another user's letters.
 */
import { ObjectId } from "mongodb";
import { database } from "../db/mongo";
import type { LetterReading, ReaderLanguage } from "../letter/letter-reading";
import type { ReadingText } from "../letter/reading-text";

/** A letter as stored. Page images are not kept (only what Claude read). */
export type StoredLetter = {
  _id: ObjectId;
  userId: string;
  createdAt: Date;
  language: ReaderLanguage;
  pageCount: number;
  done: boolean;
  reading: LetterReading;
  promptVersion: string;
  /** File names of the kept pages: only when the reader keeps photos. */
  pageFiles?: string[];
  /** Google Calendar event ids, by date number, for dates the reader added there. */
  googleEventIds?: Record<string, string>;
  /** The reading's words in the other language, made the first time it's viewed there. */
  translations?: Partial<Record<ReaderLanguage, ReadingText>>;
};

/** One Claude call, kept so cost and speed can be tracked. */
export type StoredAnalysis = {
  letterId: ObjectId;
  userId: string;
  createdAt: Date;
  model: string;
  promptVersion: string;
  usage: object;
  costInDollars: number;
  milliseconds: number;
  /** What the call was for (missing on older records, which were all readings). */
  purpose?: "reading" | "translation";
};

const letters = () => database.collection<StoredLetter>("letters");
const analyses = () => database.collection<StoredAnalysis>("analyses");

/** What's needed to save a freshly read letter. */
export type NewLetter = Omit<StoredLetter, "_id" | "createdAt" | "done">;

/** Saves a letter and the Claude call that read it. Returns the letter's id. */
export async function saveLetter(letter: NewLetter, analysis: Omit<StoredAnalysis, "letterId" | "userId" | "createdAt">) {
  const createdAt = new Date();
  const { insertedId } = await letters().insertOne({ ...letter, createdAt, done: false } as StoredLetter);
  await analyses().insertOne({ ...analysis, letterId: insertedId, userId: letter.userId, createdAt });
  return insertedId.toHexString();
}

/** The user's letters, newest first. */
export function lettersOf(userId: string) {
  return letters().find({ userId }).sort({ createdAt: -1 }).toArray();
}

/** One of the user's letters, or null if the id is wrong or it belongs to someone else. */
export async function letterOf(userId: string, letterId: string) {
  if (!ObjectId.isValid(letterId)) return null;
  return letters().findOne({ _id: new ObjectId(letterId), userId });
}

/** Marks a letter as dealt with (or not). Its dates then leave (or rejoin) the deadlines list. */
export async function markLetterDone(userId: string, letterId: string, done: boolean) {
  if (!ObjectId.isValid(letterId)) return;
  await letters().updateOne({ _id: new ObjectId(letterId), userId }, { $set: { done } });
}

/** Notes the file names of a letter's kept pages. */
export async function notePageFiles(userId: string, letterId: string, pageFiles: string[]) {
  await letters().updateOne({ _id: new ObjectId(letterId), userId }, { $set: { pageFiles } });
}

/** Notes the Google Calendar event made for date number `index`. */
export async function noteGoogleEvent(userId: string, letterId: string, index: number, eventId: string) {
  await letters().updateOne({ _id: new ObjectId(letterId), userId }, { $set: { [`googleEventIds.${index}`]: eventId } });
}

/** Deletes one of the user's letters and the record of the Claude call that read it. */
export async function deleteLetter(userId: string, letterId: string) {
  if (!ObjectId.isValid(letterId)) return;
  const _id = new ObjectId(letterId);
  await letters().deleteOne({ _id, userId });
  await analyses().deleteMany({ letterId: _id, userId });
}

/** Deletes every letter and every Claude-call record of the user. */
export async function deleteAllLettersOf(userId: string) {
  await letters().deleteMany({ userId });
  await analyses().deleteMany({ userId });
}

/** Saves a translation of a letter's words, and the Claude call that made it. */
export async function saveTranslation(letter: StoredLetter, language: ReaderLanguage, text: ReadingText, call: Omit<StoredAnalysis, "letterId" | "userId" | "createdAt" | "purpose">) {
  await letters().updateOne({ _id: letter._id, userId: letter.userId }, { $set: { [`translations.${language}`]: text } });
  await analyses().insertOne({ ...call, letterId: letter._id, userId: letter.userId, createdAt: new Date(), purpose: "translation" });
}

/** The user's letters not yet marked as dealt with. */
export function openLettersOf(userId: string) {
  return letters().find({ userId, done: false }).toArray();
}
