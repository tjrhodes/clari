/**
 * The languages clari speaks. They're the same as the reader languages
 * Claude answers in (one list, in letter-reading.ts).
 */
import { ReaderLanguage } from "../letter/letter-reading";

export const LANGUAGES = ReaderLanguage.options;
export type Language = ReaderLanguage;

/** The language used when nothing says which one the reader wants. */
export const FALLBACK_LANGUAGE: Language = "en";

/** The cookie that remembers the last language the reader used. */
export const LANGUAGE_COOKIE = "clari-language";

/** True if `text` is one of clari's languages. */
export function isLanguage(text: string | undefined | null): text is Language {
  return LANGUAGES.includes(text as Language);
}

/** The first part of a path ("it" in "/it/letters"): where clari's URLs say the language. */
export function languageInPath(path: string): string | undefined {
  return path.split("/")[1];
}

/** True when going from one path to the other changes the language. */
export function switchesLanguage(from: string, to: string): boolean {
  return languageInPath(from) !== languageInPath(to);
}

/** The other language: what the language switch offers. */
export function otherLanguage(language: Language): Language {
  return language === "en" ? "it" : "en";
}

/** Fills "{days}"-style gaps in a dictionary phrase. */
export function fill(phrase: string, values: Record<string, string | number>): string {
  return phrase.replace(/\{(\w+)\}/g, (gap, name) => String(values[name] ?? gap));
}
