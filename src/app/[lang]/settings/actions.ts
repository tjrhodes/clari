/**
 * Server actions for the settings page. Each one checks who is signed in
 * and only ever touches that reader's own data.
 */
"use server";
import { redirect } from "next/navigation";
import { deleteEverythingFor } from "@/lib/account/delete-everything";
import { signedInUser } from "@/lib/auth/signed-in-user";
import { changeSettings } from "@/lib/settings/settings-store";

/** Switches "keep photos" on or off. */
export async function setKeepPhotos(keepPhotos: boolean): Promise<void> {
  const user = await signedInUser();
  if (user) await changeSettings(user.id, { keepPhotos });
}

/** Deletes the reader's account and all their data, then goes home (signed out). */
export async function deleteMyAccount(language: string): Promise<void> {
  const user = await signedInUser();
  if (user) await deleteEverythingFor(user.id);
  redirect(`/${language}`);
}
