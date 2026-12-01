/**
 * A short fingerprint of everything that shapes Claude's answer: the
 * instructions, the output schema and the model. Change any of them and
 * the fingerprint changes, so every reading and eval run can say exactly
 * which version of the engine produced it.
 */
import { createHash } from "node:crypto";
import { z } from "zod";
import { advisorInstructions } from "./advisor-instructions";
import { LetterReading } from "./letter-reading";
import { LETTER_READER_MODEL } from "./models";

/** Eight hex characters, for example "3fa91c0d". */
export function promptVersion(): string {
  const everythingThatShapesTheAnswer = [
    advisorInstructions("en", "YYYY-MM-DD"), // a fixed date, so only the wording counts
    JSON.stringify(z.toJSONSchema(LetterReading)),
    LETTER_READER_MODEL,
  ].join("\n");
  return createHash("sha256").update(everythingThatShapesTheAnswer).digest("hex").slice(0, 8);
}
