/**
 * Which Claude model does which job, and what each one costs.
 * Change a model or a price here and the whole app follows.
 */

/** The model that reads letters. */
export const LETTER_READER_MODEL = "claude-sonnet-5-5";

/** US dollars per million tokens, from https://platform.claude.com/docs/en/about-claude/pricing */
const PRICES_PER_MILLION_TOKENS = {
  "claude-sonnet-5-5": { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
} as const;

/** The token counts Claude reports back with every answer. */
export type TokenUsage = {
  input_tokens: number;
  output_tokens: number;
  cache_read_input_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
};

/** Works out what one call to the letter reader cost, in US dollars. */
export function costOfLetterReading(usage: TokenUsage): number {
  const price = PRICES_PER_MILLION_TOKENS[LETTER_READER_MODEL];
  const dollars =
    usage.input_tokens * price.input +
    usage.output_tokens * price.output +
    (usage.cache_read_input_tokens ?? 0) * price.cacheRead +
    (usage.cache_creation_input_tokens ?? 0) * price.cacheWrite;
  return dollars / 1_000_000;
}
