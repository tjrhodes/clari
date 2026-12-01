/**
 * In the browser: reads the server's stream of ReadingEvents line by line
 * and turns Claude's growing JSON into a partial reading to show.
 */
import { Allow, parse } from "partial-json";
import type { LetterReading } from "../letter/letter-reading";
import type { DeepPartial } from "../util/deep-partial";
import type { ReadingEvent } from "./reading-events";

/** Calls `onEvent` for every event in the response, in order, as they arrive. */
export async function followEvents(response: Response, onEvent: (event: ReadingEvent) => void): Promise<void> {
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  let unfinishedLine = "";
  for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
    const lines = (unfinishedLine + chunk.value).split("\n");
    unfinishedLine = lines.pop() ?? ""; // the last piece may be half a line: keep it for the next chunk
    lines.filter(Boolean).forEach((line) => onEvent(JSON.parse(line)));
  }
}

/** Whatever can be read so far from JSON that is still being written. */
export function readingSoFar(jsonSoFar: string): DeepPartial<LetterReading> {
  try {
    return parse(jsonSoFar, Allow.ALL) ?? {};
  } catch {
    return {}; // too little text yet to make anything of
  }
}
