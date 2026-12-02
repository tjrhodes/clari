/**
 * Server actions for one letter's page.
 */
"use server";
import { redirect } from "next/navigation";
import { deleteOneLetter } from "@/lib/account/delete-everything";
import { signedInUser } from "@/lib/auth/signed-in-user";
import { markLetterDone } from "@/lib/letters/letters-store";

/** Marks the reader's letter as dealt with, or not. Does nothing for anyone not signed in. */
export async function setLetterDone(letterId: string, done: boolean): Promise<void> {
  const user = await signedInUser();
  if (user) await markLetterDone(user.id, letterId, done);
}

/** Deletes the reader's letter (reading, record and photos), then shows their letters. */
export async function deleteThisLetter(letterId: string, language: string): Promise<void> {
  const user = await signedInUser();
  if (user) await deleteOneLetter(user.id, letterId);
  redirect(`/${language}/letters`);
}
