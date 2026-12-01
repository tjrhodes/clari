/**
 * What the server accepts as the pages of one letter, in one place for
 * every route that takes letters.
 */
import { ReaderLanguage } from "./letter-reading";

/** A letter with more pages than this is probably a mistake, and would cost a lot. */
export const MOST_PAGES_PER_LETTER = 10;

/** The pages and language from an uploaded form, or the reason they can't be used. */
export function pagesFromForm(form: FormData) {
  const pages = form.getAll("pages").filter((page): page is File => page instanceof File);
  const language = ReaderLanguage.catch("en").parse(form.get("language"));
  if (pages.length === 0) return { problem: "No pages were sent." } as const;
  if (pages.length > MOST_PAGES_PER_LETTER) return { problem: `Please send at most ${MOST_PAGES_PER_LETTER} pages.` } as const;
  return { pages, language } as const;
}
