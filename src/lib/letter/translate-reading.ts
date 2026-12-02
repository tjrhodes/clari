/**
 * Translates a reading's words into the other language with Claude Haiku
 * (fast and cheap). Only words go in and come out; the facts stay with the
 * original reading (see reading-text.ts).
 */
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { claude } from "./claude-client";
import type { ReaderLanguage } from "./letter-reading";
import { TRANSLATOR_MODEL, costOf } from "./models";
import { linesUp, ReadingText } from "./reading-text";

const LANGUAGE_NAMES: Record<ReaderLanguage, string> = { en: "English", it: "Italian" };

/** The instructions for the translator. */
function translatorInstructions(into: ReaderLanguage): string {
  return [
    `Translate the texts in this JSON into ${LANGUAGE_NAMES[into]}. They explain an official Italian letter to its reader.`,
    "Return the same JSON shape: the same number of items in every list, in the same order.",
    "Keep Italian legal terms in brackets exactly as they are, for example (avviso bonario).",
    "Never change numbers, dates, amounts, names, reference numbers, addresses or email addresses.",
    "Use plain, calm language and speak to the reader as \"you\".",
  ].join("\n");
}

/** The words in the other language, with what the translation cost. Throws if they don't line up. */
export async function translateReadingText(text: ReadingText, into: ReaderLanguage) {
  const answer = await claude.messages.parse({
    model: TRANSLATOR_MODEL,
    max_tokens: 4000,
    system: translatorInstructions(into),
    messages: [{ role: "user", content: JSON.stringify(text) }],
    output_config: { format: zodOutputFormat(ReadingText) },
  });
  const translated = answer.parsed_output;
  if (!translated || !linesUp(text, translated)) throw new Error("The translation didn't line up with the original");
  return { text: translated, usage: answer.usage, costInDollars: costOf(TRANSLATOR_MODEL, answer.usage) };
}
