/**
 * Everything the letter spike page keeps track of, and the things it can do:
 * add or remove pages, pick a language, and send the letter to Claude.
 */
"use client";
import { useState } from "react";
import { shrinkPhotoForUpload } from "@/lib/images/shrink-photo";
import type { LetterReading, ReaderLanguage } from "@/lib/letter/letter-reading";
import type { TokenUsage } from "@/lib/letter/models";

/** What /api/analyse sends back when it worked. */
export type AnalyseAnswer = { reading: LetterReading | null; usage: TokenUsage; costInDollars: number };

/** One page the reader picked: the shrunk file, plus a preview URL for photos (null for PDFs). */
export type PickedPage = { file: File; preview: string | null };

/** Everything the page shows. */
type ReaderState = {
  pages: PickedPage[];
  language: ReaderLanguage;
  isReading: boolean;
  answer: AnalyseAnswer | null;
  problem: string | null;
};
type Change = (now: ReaderState) => Partial<ReaderState>;

/** How the page looks before anything has happened. */
const NOTHING_YET: ReaderState = { pages: [], language: "en", isReading: false, answer: null, problem: null };

/** The page's state plus the actions it can take. */
export function useLetterReader() {
  const [state, setState] = useState(NOTHING_YET);
  const change = (how: Change) => setState((now) => ({ ...now, ...how(now) }));
  return {
    ...state,
    chooseLanguage: (language: ReaderLanguage) => change(() => ({ language })),
    addPages: (picked: FileList | null) => shrinkAndAddPages(picked, change),
    removePage: (index: number) => change((now) => ({ pages: withoutPage(now.pages, index) })),
    readTheLetter: () => sendLetterToClaude(state, change),
  };
}

/** Shrinks newly picked photos and adds them after the pages already there. */
async function shrinkAndAddPages(picked: FileList | null, change: (how: Change) => void) {
  if (!picked?.length) return;
  const shrunk = await Promise.all(Array.from(picked).map(shrinkPhotoForUpload));
  const added = shrunk.map((file) => ({ file, preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : null }));
  change((now) => ({ pages: [...now.pages, ...added], answer: null }));
}

/** The pages without the one at `index`, whose preview URL is freed. */
function withoutPage(pages: PickedPage[], index: number): PickedPage[] {
  const leaving = pages[index];
  if (leaving?.preview) URL.revokeObjectURL(leaving.preview);
  return pages.filter((_, i) => i !== index);
}

/** Posts the pages to the server and shows either Claude's reading or the problem. */
async function sendLetterToClaude(state: ReaderState, change: (how: Change) => void) {
  change(() => ({ isReading: true, answer: null, problem: null }));
  try {
    const response = await fetch("/api/analyse", { method: "POST", body: letterAsForm(state) });
    const body = await response.json();
    change(() => (response.ok ? { answer: body } : { problem: body.error }));
  } catch {
    change(() => ({ problem: "Couldn't reach the server. Check your connection." }));
  } finally {
    change(() => ({ isReading: false }));
  }
}

/** Packs the pages and language into the form /api/analyse expects. */
function letterAsForm(state: ReaderState): FormData {
  const form = new FormData();
  state.pages.forEach((page) => form.append("pages", page.file));
  form.append("language", state.language);
  return form;
}
