/**
 * Server actions for one letter's page.
 */
"use server";
import { signedInUser } from "@/lib/auth/signed-in-user";
import { markLetterDone } from "@/lib/letters/letters-store";

/** Marks the reader's letter as dealt with, or not. Does nothing for anyone not signed in. */
export async function setLetterDone(letterId: string, done: boolean): Promise<void> {
  const user = await signedInUser();
  if (user) await markLetterDone(user.id, letterId, done);
}
