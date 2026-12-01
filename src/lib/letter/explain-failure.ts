/**
 * Turns an error from reading a letter into a message the reader can see,
 * and logs the details for us.
 */
import Anthropic from "@anthropic-ai/sdk";
import { UnreadablePageError } from "./read-letter";

/** A message that is safe and useful to show the reader. */
export function explainFailure(error: unknown): string {
  if (error instanceof UnreadablePageError) return error.message;
  if (error instanceof Anthropic.AuthenticationError) return "clari's Claude API key isn't valid. Check ANTHROPIC_API_KEY in .env.local.";
  console.error("Reading a letter failed:", error);
  return "Claude couldn't read this letter just now. Please try again.";
}
