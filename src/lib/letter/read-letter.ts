/**
 * Sends the pages of a letter to Claude and gets back a checked LetterReading.
 *
 * Only ever runs on the server: it uses the API key, which must never
 * reach the browser.
 */
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { advisorInstructions } from "./advisor-instructions";
import { LetterReading, type ReaderLanguage } from "./letter-reading";
import { LETTER_READER_MODEL, costOfLetterReading } from "./models";
import { todayInItaly } from "./today";
import { withDatesWorkedOut } from "../dates/work-out-dates";

/** One client for the whole server. It reads ANTHROPIC_API_KEY from the environment. */
const claude = new Anthropic();

/** Room for a long reading plus a draft reply. */
const MOST_TOKENS_CLAUDE_MAY_WRITE = 4000;

/**
 * Reads the letter and says what it cost, so every call can be measured.
 * `today` can be fixed (YYYY-MM-DD) so that evals give repeatable results.
 */
export async function readLetter(pages: File[], language: ReaderLanguage, today = todayInItaly()) {
  const answer = await claude.messages.parse(await requestToReadLetter(pages, language, today));
  return whatTheReadingGave(answer);
}

/**
 * The same, but hands over Claude's answer bit by bit as it is written,
 * so the reader can watch it arrive. `onText` gets each new piece of text.
 */
export async function readLetterLive(pages: File[], language: ReaderLanguage, onText: (newText: string) => void) {
  const stream = claude.messages.stream(await requestToReadLetter(pages, language, todayInItaly()));
  stream.on("text", (newText) => onText(newText));
  return whatTheReadingGave(await stream.finalMessage());
}

/** The request both ways of reading send: model, instructions, pages and answer format. */
async function requestToReadLetter(pages: File[], language: ReaderLanguage, today: string) {
  return {
    model: LETTER_READER_MODEL,
    max_tokens: MOST_TOKENS_CLAUDE_MAY_WRITE,
    system: advisorInstructions(language, today),
    messages: [{ role: "user" as const, content: await pagesAsClaudeContent(pages) }],
    output_config: { format: zodOutputFormat(LetterReading) },
  };
}

/** The checked reading (counted dates worked out in code), the tokens used and what they cost. */
function whatTheReadingGave(answer: { parsed_output?: LetterReading | null; usage: Anthropic.Usage }) {
  return {
    reading: answer.parsed_output ? withDatesWorkedOut(answer.parsed_output) : null,
    usage: answer.usage,
    costInDollars: costOfLetterReading(answer.usage),
  };
}

/** Turns the uploaded pages into what Claude reads: every page, then a short request. */
async function pagesAsClaudeContent(pages: File[]): Promise<Anthropic.ContentBlockParam[]> {
  const pageBlocks = await Promise.all(pages.map(pageAsClaudeBlock));
  const request = `These are the ${pages.length} page(s) of one letter, in order. Please read it.`;
  return [...pageBlocks, { type: "text", text: request }];
}

/** A PDF goes to Claude as a document; a photo goes as an image. */
async function pageAsClaudeBlock(page: File): Promise<Anthropic.ContentBlockParam> {
  const data = Buffer.from(await page.arrayBuffer()).toString("base64");
  if (page.type === "application/pdf") {
    return { type: "document", source: { type: "base64", media_type: "application/pdf", data } };
  }
  return { type: "image", source: { type: "base64", media_type: photoTypeOf(page), data } };
}

/** The photo formats Claude accepts. Phones' HEIC is turned into JPEG in the browser first. */
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
type PhotoType = (typeof PHOTO_TYPES)[number];

/** Checks the photo is a format Claude accepts, and says which one. */
function photoTypeOf(page: File): PhotoType {
  const type = PHOTO_TYPES.find((accepted) => accepted === page.type);
  if (!type) throw new UnreadablePageError(`Pages must be JPEG, PNG, WebP, GIF or PDF, not ${page.type}`);
  return type;
}

/** A page the reader sent that Claude can't take. The message is safe to show them. */
export class UnreadablePageError extends Error {}
