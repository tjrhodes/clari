/**
 * The shape of an eval file: documents with the answers we expect for them.
 *
 * Built from the LetterReading schema itself, so an expected value can
 * only ever be a value Claude is allowed to give (one source of truth).
 * Lists mean "any of these is right"; dates and amounts listed must appear
 * in the reading, and any extra ones are fine.
 */
import { z } from "zod";
import { LetterReading, ReaderLanguage } from "../letter/letter-reading";

const field = LetterReading.shape;

/** "Any of these values is right" for one field of the reading. */
const anyOf = <Field extends z.ZodType>(oneValue: Field) => z.array(oneValue).optional();

/** A date that must be in the reading, with the kinds that count as right. */
const ExpectedDate = z.object({ date: z.string(), kind: z.array(field.keyDates.element.shape.kind) });

/** An amount that must be in the reading, with the kinds that count as right. */
const ExpectedAmount = z.object({ euros: z.number(), kind: z.array(field.amounts.element.shape.kind) });

/** What one document should be read as. */
export const EvalCase = z.object({
  file: z.string(),
  public: z.boolean().optional(),
  fromPublicBody: anyOf(field.fromPublicBody),
  documentKind: anyOf(field.documentKind),
  senderCategory: anyOf(field.senderCategory),
  needsActionNow: anyOf(field.needsActionNow),
  riskLevel: anyOf(field.riskLevel),
  draftReply: z.boolean().optional().describe("Whether a draft reply should be written"),
  keyDates: z.array(ExpectedDate).optional(),
  amounts: z.array(ExpectedAmount).optional(),
  summaryMentions: z
    .array(z.union([z.string(), z.array(z.string())]))
    .optional()
    .describe('Words the summary must contain; a list means any one of them will do, e.g. ["nodule", "formation"]'),
});
export type EvalCase = z.infer<typeof EvalCase>;

/** A whole eval file: shared settings plus the cases. */
export const EvalSuite = z.object({
  about: z.string().optional(),
  today: z.string().describe("The fixed 'today' every case is read on, so results repeat"),
  language: ReaderLanguage,
  summaryMustNeverMention: z.array(z.string()).default([]),
  cases: z.array(EvalCase),
});
export type EvalSuite = z.infer<typeof EvalSuite>;
