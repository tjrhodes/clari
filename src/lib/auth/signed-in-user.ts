/**
 * Who is signed in, for server code. Pages use `userOrSendHome`;
 * API routes use `signedInUser` and answer 401 themselves.
 */
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

/** The signed-in user, or null. */
export async function signedInUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}

/** The signed-in user; anyone else is sent to the home page to sign in. */
export async function userOrSendHome(language: string) {
  const user = await signedInUser();
  if (!user) redirect(`/${language}`);
  return user;
}
