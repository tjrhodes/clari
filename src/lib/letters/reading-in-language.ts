/**
 * A letter's reading in the language the page is shown in. The first time
 * it's asked for in the other language, its words are translated and
 * saved; after that the saved translation is used. If translating fails,
 * the original reading is shown rather than nothing.
 */
import type { LetterReading, ReaderLanguage } from "../letter/letter-reading";
import { textOf, withText } from "../letter/reading-text";
import { translateReadingText } from "../letter/translate-reading";
import { TRANSLATOR_MODEL } from "../letter/models";
import { saveTranslation, type StoredLetter } from "./letters-store";

/** The reading in `language`: the original, a saved translation, or a new one. */
export async function readingIn(letter: StoredLetter, language: ReaderLanguage): Promise<LetterReading> {
  if (letter.language === language) return letter.reading;
  const saved = letter.translations?.[language];
  if (saved) return withText(letter.reading, saved);
  return translateAndSave(letter, language).catch((error) => {
    console.error("Translating a reading failed:", error);
    return letter.reading;
  });
}

/** Translates the words, saves them for next time, and returns the translated reading. */
async function translateAndSave(letter: StoredLetter, language: ReaderLanguage): Promise<LetterReading> {
  const startedAt = Date.now();
  const { text, usage, costInDollars } = await translateReadingText(textOf(letter.reading), language);
  const call = { model: TRANSLATOR_MODEL, promptVersion: "translate-1", usage, costInDollars, milliseconds: Date.now() - startedAt };
  await saveTranslation(letter, language, text, call);
  return withText(letter.reading, text);
}
