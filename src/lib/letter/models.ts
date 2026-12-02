/**
 * Which Claude model does which job, and what each one costs.
 * Change a model or a price here and the whole app follows.
 */

/** The model that reads letters. */
export const LETTER_READER_MODEL = "claude-sonnet-5-5";

/** The fast, cheap model that translates a reading's text into the other language. */
export const TRANSLATOR_MODEL = "claude-haiku-5-5";

/**
 * US dollars per million tokens, from https://platform.claude.com/docs/en/about-claude/pricing
 * (Haiku's prompt rate is for prompts under 100,000 tokens, which translations always are.)
 * Cache prices follow Anthropic's usual ratios: reads 0.1× input, writes 1.25× input.
 */
const PRICES_PER_MILLION_TOKENS = {
  "claude-sonnet-5-5": { input: 2, output: 10, cacheRead: 0.2, cacheWrite: 2.5 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
} as const;

export type PricedModel = keyof typeof PRICES_PER_MILLION_TOKENS;

/** The token counts Claude reports back with every answer. */
export type TokenUsage = {
  input_tokens: number;
  output_tokens: number;
  cache_read_input_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
};

/** Works out what one call to a model cost, in US dollars. */
export function costOf(model: PricedModel, usage: TokenUsage): number {
  const price = PRICES_PER_MILLION_TOKENS[model];
  const dollars =
    usage.input_tokens * price.input +
    usage.output_tokens * price.output +
    (usage.cache_read_input_tokens ?? 0) * price.cacheRead +
    (usage.cache_creation_input_tokens ?? 0) * price.cacheWrite;
  return dollars / 1_000_000;
}
