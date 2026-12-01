/**
 * The messages the server sends while a letter is being read, one JSON
 * object per line. Shared by the server (which sends them) and the browser
 * (which reads them), so both sides agree on their shape.
 */

export type ReadingEvent =
  /** Another piece of Claude's answer (JSON text, arriving bit by bit). */
  | { type: "text"; text: string }
  /** The reading is finished and saved under this id. */
  | { type: "saved"; letterId: string }
  /** Something went wrong; the message can be shown to the reader. */
  | { type: "problem"; message: string };

/** One event as a line of the stream. */
export function eventAsLine(event: ReadingEvent): string {
  return `${JSON.stringify(event)}\n`;
}
