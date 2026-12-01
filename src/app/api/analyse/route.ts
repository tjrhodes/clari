/**
 * POST /api/analyse
 *
 * The browser sends the pages of one letter (form field "pages", repeated)
 * and the reader's language (form field "language": "en" or "it").
 * It gets back what Claude read, the token usage and the cost.
 */
import Anthropic from "@anthropic-ai/sdk";
import { readLetter, UnreadablePageError } from "@/lib/letter/read-letter";
import { ReaderLanguage } from "@/lib/letter/letter-reading";

/** A letter with more pages than this is probably a mistake, and would cost a lot. */
const MOST_PAGES_PER_LETTER = 10;

/** Reads the letter the browser sent and answers with what Claude found. */
export async function POST(request: Request) {
  const form = await request.formData();
  const pages = form.getAll("pages").filter((page): page is File => page instanceof File);
  const language = ReaderLanguage.catch("en").parse(form.get("language"));
  const problem = problemWithPages(pages);
  if (problem) return Response.json({ error: problem }, { status: 400 });
  try {
    return Response.json(await readLetter(pages, language));
  } catch (error) {
    return Response.json({ error: explainFailure(error) }, { status: 502 });
  }
}

/** Says what is wrong with the pages sent, or null if they look fine. */
function problemWithPages(pages: File[]): string | null {
  if (pages.length === 0) return "No pages were sent.";
  if (pages.length > MOST_PAGES_PER_LETTER) return `Please send at most ${MOST_PAGES_PER_LETTER} pages.`;
  return null;
}

/** Turns an error into a message for the reader, and logs the details for us. */
function explainFailure(error: unknown): string {
  if (error instanceof UnreadablePageError) return error.message;
  if (error instanceof Anthropic.AuthenticationError) return "clari's Claude API key isn't valid. Check ANTHROPIC_API_KEY in .env.local.";
  console.error("Reading a letter failed:", error);
  return "Claude couldn't read this letter just now. Please try again.";
}
