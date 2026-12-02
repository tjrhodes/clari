/**
 * The shape of everything clari reads out of a letter.
 *
 * This one Zod schema is the single source of truth. It is:
 *  - sent to Claude as the exact format its answer must take,
 *  - used to check Claude's answer when it comes back,
 *  - turned into the LetterReading type the rest of the app uses.
 * Claude reports what the letter says; anything that can be computed
 * (such as whether a date has passed) is worked out in code instead.
 * Each .describe() is read by Claude, so it doubles as an instruction.
 */
import { z } from "zod";

/** The two languages a reader can ask for. */
export const ReaderLanguage = z.enum(["en", "it"]);
export type ReaderLanguage = z.infer<typeof ReaderLanguage>;

/** How sure Claude is that it read one value correctly. */
const confidence = z
  .enum(["high", "medium", "low"])
  .describe("How sure you are that this value was read correctly from the letter");

/** The exact words in the letter a value came from, so the reader can check it. */
const sourceQuote = z
  .string()
  .describe("The exact sentence in the letter, in Italian, that this value comes from. It must contain the value itself");

/** What a date in the letter means for the reader. */
const DateKind = z
  .enum(["deadline", "appointment", "event", "starts", "ends", "review"])
  .describe("deadline: the reader must do something by then (not a period that simply runs out for the office, which is 'ends'); appointment: the reader must be somewhere; event: something happens then; starts/ends: when something takes or stops taking effect; review: a planned re-check");

/**
 * How the letter counts a deadline ("entro 60 giorni dalla notifica").
 * When Claude gives this, clari works the date out in code (lib/dates).
 */
export const DeadlineRule = z.object({
  startDate: z.string().describe("YYYY-MM-DD the count starts from, as the letter states it (e.g. the notification date)"),
  amount: z.number().int().describe("How many days or months"),
  unit: z.enum(["calendar_days", "working_days", "months"]),
  courtDeadline: z.boolean().describe("True if this is a deadline to go to court (ricorso giudiziario)"),
  augustBreakApplies: z.boolean().describe("True only for court deadlines where the August suspension (sospensione feriale, 1-31 Aug) applies. Never for labour, social security or INPS matters, or for administrative deadlines"),
});
export type DeadlineRule = z.infer<typeof DeadlineRule>;

/** A date that matters to the reader. Whether it has passed is worked out in code, not by Claude. */
const KeyDate = z.object({
  date: z.string().describe("Absolute date as YYYY-MM-DD, never a relative one"),
  countedFrom: DeadlineRule.nullable().describe("If the letter states this date as a count from a start date, the rule; otherwise null"),
  kind: DateKind,
  label: z.string().describe("What happens or must happen on this date, in the reader's language"),
  sourceQuote,
  confidence,
});

/** What a sum of money means for the reader. */
const AmountKind = z
  .enum(["to_pay", "to_receive", "limit", "for_reference"])
  .describe("What the letter says the amount is, even if its deadline has passed (the app shows that separately). to_pay: the letter asks the reader to pay it, including discounted amounts; to_receive: the reader gets it; limit: a threshold, such as an income limit or a legal maximum; for_reference: mentioned only for information");

/** A sum of money the letter mentions. */
const Amount = z.object({
  euros: z.number().describe("The amount in euros, for example 123.45"),
  kind: AmountKind,
  label: z.string().describe("What this amount is, in the reader's language"),
  sourceQuote,
  confidence,
});

/** The kinds of office that send letters, so the app can group and colour them. */
const SenderCategory = z.enum([
  "tax", "tax_collection", "social_security", "municipality",
  "health", "transport", "police_or_prefecture", "courts", "other",
]);

/** What kind of document this is, which decides how the app presents it. */
const DocumentKind = z
  .enum(["notice_or_demand", "decision", "certificate_or_record", "form", "appointment", "medical_report", "information", "contract", "other"])
  .describe("What the document is, whoever sent it (fromPublicBody says who). notice_or_demand: asks the reader to pay, reply or act; decision: an outcome, usually with appeal rights; certificate_or_record: confirms a status; form: a form to fill in or already filled in; appointment: a booking; medical_report: clinical findings; information: general notice or circular; contract: an agreement between parties");

/** Everything clari tells the reader about one letter. */
export const LetterReading = z.object({
  fromPublicBody: z.boolean().describe("True if an Italian public body (or a health service acting for one) issued this document"),
  documentKind: DocumentKind,
  needsActionNow: z.boolean().describe("True only if, as of today, the reader still has something to do or decide"),
  sender: z.string().describe("The office that sent it, for example Agenzia delle Entrate"),
  senderCategory: SenderCategory,
  letterType: z.string().describe("The Italian name for this kind of letter, for example avviso bonario"),
  summary: z.string().describe("Two or three plain sentences in the reader's language: what this is and what it wants"),
  keyDates: z.array(KeyDate),
  amounts: z.array(Amount),
  actions: z.array(z.string()).describe("The concrete steps the reader should take, in order, in their language"),
  consequences: z.string().describe("What happens if the reader ignores the letter, in their language"),
  priority: z.enum(["low", "medium", "high"]).describe("How soon and how seriously the reader should deal with this, as of today. high: act soon and consider professional help; medium: something to do, not urgent; low: nothing pressing"),
  draftReply: z.string().nullable().describe("A short draft reply in Italian, or null when no reply is needed"),
  unreadable: z.array(z.string()).describe("Only real reading problems: illegible text, cut-off lines, missing pages. Empty if there are none"),
});
export type LetterReading = z.infer<typeof LetterReading>;
