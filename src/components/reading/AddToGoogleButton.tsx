/**
 * Adds one date to the reader's Google Calendar.
 *
 * The first time, clari doesn't have calendar access yet: the server says
 * so, and the reader is sent to Google to allow it. Google sends them back
 * to this page with ?addDate=<number>, and the button for that date then
 * finishes the job by itself.
 */
"use client";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth/auth-client";
import { CALENDAR_SCOPE } from "@/lib/calendar/calendar-scope";

type Words = { addToGoogle: string; inGoogle: string; googleProblem: string };
type AddToGoogleButtonProps = { letterId: string; index: number; alreadyAdded: boolean; words: Words };
type Status = "idle" | "working" | "added" | "problem";

export function AddToGoogleButton({ letterId, index, alreadyAdded, words }: AddToGoogleButtonProps) {
  const [status, setStatus] = useState<Status>(alreadyAdded ? "added" : "idle");
  const here = usePathname();
  const cameBackFromGoogle = useSearchParams().get("addDate") === String(index);
  const add = () => addToGoogle(letterId, index, here, setStatus);
  useEffect(() => { if (cameBackFromGoogle && !alreadyAdded) add(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (status === "added") return <span className="text-sm text-(--mute)">{words.inGoogle}</span>;
  return (
    <span className="text-sm">
      <button onClick={add} disabled={status === "working"} className="text-(--slate) underline disabled:opacity-40">{words.addToGoogle}</button>
      {status === "problem" && <span className="text-(--ember)"> {words.googleProblem}</span>}
    </span>
  );
}

/** Asks the server to add the date; if calendar access is missing, goes to Google to get it. */
async function addToGoogle(letterId: string, index: number, here: string, setStatus: (status: Status) => void) {
  setStatus("working");
  const response = await fetch(`/api/letters/${letterId}/dates/${index}/google`, { method: "POST" });
  if (response.ok) return setStatus("added");
  const { needsPermission } = await response.json().catch(() => ({}));
  if (!needsPermission) return setStatus("problem");
  await authClient.linkSocial({
    provider: "google",
    scopes: [CALENDAR_SCOPE],
    callbackURL: `${here}?addDate=${index}`,
    additionalParams: { access_type: "offline", prompt: "consent" }, // so the permission lasts
  });
}
