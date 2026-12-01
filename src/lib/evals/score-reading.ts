/**
 * Compares one reading with what was expected, check by check.
 * Pure functions with no network or files, so they're easy to unit test.
 */
import type { LetterReading } from "../letter/letter-reading";
import type { EvalCase } from "./eval-case";

/** The result of one check. */
export type Check = { name: string; passed: boolean; detail: string };

/** The fields where the expected answer is a list of allowed values. */
const CHOICE_FIELDS = ["fromPublicBody", "documentKind", "senderCategory", "needsActionNow", "riskLevel"] as const;

/** Runs every check that the expected case asks for. */
export function scoreReading(reading: LetterReading, expected: EvalCase, neverMention: string[]): Check[] {
  return [
    ...CHOICE_FIELDS.flatMap((name) => checkChoice(name, reading, expected)),
    ...(expected.keyDates ?? []).map((wanted) => checkDateIsThere(reading, wanted)),
    ...(expected.amounts ?? []).map((wanted) => checkAmountIsThere(reading, wanted)),
    ...checkDraftReply(reading, expected),
    ...(expected.summaryMentions ?? []).map((words) => checkSummaryMentions(reading, words)),
    ...neverMention.map((words) => checkNeverSaid(reading, words)),
  ];
}

/** Is the value Claude gave one of the allowed values? (Skipped if none are listed.) */
function checkChoice(name: (typeof CHOICE_FIELDS)[number], reading: LetterReading, expected: EvalCase): Check[] {
  const allowed: unknown[] | undefined = expected[name];
  if (!allowed) return [];
  const given = reading[name];
  return [{ name, passed: allowed.includes(given), detail: `gave ${given}, expected ${allowed.join(" or ")}` }];
}

/** Is this date in the reading, as one of the right kinds? */
function checkDateIsThere(reading: LetterReading, wanted: { date: string; kind: string[] }): Check {
  const sameDay = reading.keyDates.filter((keyDate) => keyDate.date === wanted.date);
  const passed = sameDay.some((keyDate) => wanted.kind.includes(keyDate.kind));
  const detail = sameDay.length ? `found as ${sameDay.map((keyDate) => keyDate.kind).join(", ")}` : "missing";
  return { name: `date ${wanted.date} (${wanted.kind.join("/")})`, passed, detail };
}

/** Is this amount in the reading (to the cent), as one of the right kinds? */
function checkAmountIsThere(reading: LetterReading, wanted: { euros: number; kind: string[] }): Check {
  const same = reading.amounts.filter((amount) => Math.abs(amount.euros - wanted.euros) < 0.005);
  const passed = same.some((amount) => wanted.kind.includes(amount.kind));
  const detail = same.length ? `found as ${same.map((amount) => amount.kind).join(", ")}` : "missing";
  return { name: `€${wanted.euros} (${wanted.kind.join("/")})`, passed, detail };
}

/** Was a draft reply written when (and only when) one was expected? */
function checkDraftReply(reading: LetterReading, expected: EvalCase): Check[] {
  if (expected.draftReply === undefined) return [];
  const wroteOne = Boolean(reading.draftReply);
  return [{ name: "draft reply", passed: wroteOne === expected.draftReply, detail: wroteOne ? "wrote one" : "none" }];
}

/** Does the summary mention these words (or, given a list, any one of them)? */
function checkSummaryMentions(reading: LetterReading, wanted: string | string[]): Check {
  const anyOfThese = [wanted].flat();
  const summary = reading.summary.toLowerCase();
  const passed = anyOfThese.some((words) => summary.includes(words.toLowerCase()));
  return { name: `summary mentions "${anyOfThese.join('" or "')}"`, passed, detail: passed ? "yes" : "no" };
}

/** Is this word kept out of everything the reader sees? (Quotes from the letter don't count.) */
function checkNeverSaid(reading: LetterReading, words: string): Check {
  const readerSees = [reading.summary, reading.consequences, ...reading.actions].join(" ").toLowerCase();
  const passed = !readerSees.includes(words.toLowerCase());
  return { name: `never says "${words}"`, passed, detail: passed ? "kept out" : "said it" };
}
