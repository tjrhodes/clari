/**
 * Everything the scan screen keeps track of: the pages picked, the reading
 * as it arrives, and any problem. When the reading is saved, it moves on to
 * the letter's own page.
 */
"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { shrinkPhotoForUpload } from "@/lib/images/shrink-photo";
import type { Language } from "@/lib/i18n/languages";
import type { LetterReading } from "@/lib/letter/letter-reading";
import { followEvents, readingSoFar } from "@/lib/letters/follow-reading";
import type { ReadingEvent } from "@/lib/letters/reading-events";
import type { DeepPartial } from "@/lib/util/deep-partial";

/** One page picked: an id (for lists), the shrunk file and, for photos, a preview. */
export type PickedPage = { id: string; file: File; preview: string | null };

type ScanState = { pages: PickedPage[]; isReading: boolean; reading: DeepPartial<LetterReading> | null; problem: string | null };
type Change = (now: ScanState) => Partial<ScanState>;

const NOTHING_YET: ScanState = { pages: [], isReading: false, reading: null, problem: null };

/** The screen's state, plus what it can do. */
export function useScan(language: Language, offlineMessage: string) {
  const router = useRouter();
  const [state, setState] = useState(NOTHING_YET);
  const change = (how: Change) => setState((now) => ({ ...now, ...how(now) }));
  const openLetter = (letterId: string) => router.push(`/${language}/letters/${letterId}`);
  return {
    ...state,
    addPages: (picked: FileList | File[] | null) => shrinkAndAdd(picked, change),
    removePage: (index: number) => change((now) => ({ pages: withoutPage(now.pages, index) })),
    readTheLetter: () => sendForReading(state.pages, language, { change, openLetter, offlineMessage }),
  };
}

/** Shrinks newly picked photos and adds them after the pages already there. */
async function shrinkAndAdd(picked: FileList | File[] | null, change: (how: Change) => void) {
  if (!picked?.length) return;
  const shrunk = await Promise.all(Array.from(picked).map(shrinkPhotoForUpload));
  const added = shrunk.map((file) => ({ id: nextPageId(), file, preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : null }));
  change((now) => ({ pages: [...now.pages, ...added], problem: null }));
}

/** A new id for each page picked (crypto.randomUUID needs HTTPS, which a phone testing over the LAN doesn't have). */
let pagesPicked = 0;
const nextPageId = () => `page-${++pagesPicked}`;

/** The pages without the one at `index`, whose preview is freed. */
function withoutPage(pages: PickedPage[], index: number): PickedPage[] {
  if (pages[index]?.preview) URL.revokeObjectURL(pages[index].preview);
  return pages.filter((_, i) => i !== index);
}

type Helpers = { change: (how: Change) => void; openLetter: (letterId: string) => void; offlineMessage: string };

/** Sends the pages, shows the reading as it arrives, and opens the letter once saved. */
async function sendForReading(pages: PickedPage[], language: Language, helpers: Helpers) {
  helpers.change(() => ({ isReading: true, reading: null, problem: null }));
  try {
    const response = await fetch("/api/letters", { method: "POST", body: letterAsForm(pages, language) });
    if (response.ok) await followEvents(response, reactTo(helpers));
    else await showRefusal(response, helpers.change);
  } catch {
    helpers.change(() => ({ problem: helpers.offlineMessage }));
  }
  helpers.change(() => ({ isReading: false }));
}

/** Shows why the server refused (for example: not signed in, too many pages). */
async function showRefusal(response: Response, change: (how: Change) => void) {
  const { error } = await response.json().catch(() => ({ error: response.statusText }));
  change(() => ({ problem: error }));
}

/** What to do with each event: grow the reading, open the saved letter, or show the problem. */
function reactTo({ change, openLetter }: Helpers) {
  let jsonSoFar = "";
  return (event: ReadingEvent) => {
    if (event.type === "text") jsonSoFar += event.text;
    if (event.type === "text") change(() => ({ reading: readingSoFar(jsonSoFar) }));
    if (event.type === "saved") openLetter(event.letterId);
    if (event.type === "problem") change(() => ({ problem: event.message }));
  };
}

/** The pages and language, as the form /api/letters expects. */
function letterAsForm(pages: PickedPage[], language: Language): FormData {
  const form = new FormData();
  pages.forEach((page) => form.append("pages", page.file));
  form.append("language", language);
  return form;
}
