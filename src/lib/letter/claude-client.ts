/**
 * The one Claude client for the whole server. It reads ANTHROPIC_API_KEY
 * from the environment, so it must only ever be used in server code.
 */
import Anthropic from "@anthropic-ai/sdk";

export const claude = new Anthropic();
