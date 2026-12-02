/**
 * POST /api/letters
 *
 * The signed-in reader sends the pages of one letter (form field "pages",
 * repeated) and their language ("language": "en" or "it"). The answer is a
 * stream of ReadingEvents, one JSON object per line: Claude's answer as it
 * is written, then the id the finished reading was saved under.
 * (X-Accel-Buffering: no tells nginx to pass each line on at once.)
 */
import { signedInUser } from "@/lib/auth/signed-in-user";
import { explainFailure } from "@/lib/letter/explain-failure";
import type { ReaderLanguage } from "@/lib/letter/letter-reading";
import { LETTER_READER_MODEL } from "@/lib/letter/models";
import { pagesFromForm } from "@/lib/letter/page-rules";
import { promptVersion } from "@/lib/letter/prompt-version";
import { readLetterLive } from "@/lib/letter/read-letter";
import { eventAsLine, type ReadingEvent } from "@/lib/letters/reading-events";
import { notePageFiles, saveLetter } from "@/lib/letters/letters-store";
import { keepPhotos } from "@/lib/letters/photo-store";
import { settingsOf } from "@/lib/settings/settings-store";

/** Checks who is asking and what they sent, then streams the reading. */
export async function POST(request: Request) {
  const user = await signedInUser();
  if (!user) return Response.json({ error: "Please sign in first." }, { status: 401 });
  const letter = pagesFromForm(await request.formData());
  if ("problem" in letter) return Response.json({ error: letter.problem }, { status: 400 });
  const events = readAndSaveAsEvents(user.id, letter.pages, letter.language);
  return new Response(events, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}

/** A stream that sends Claude's answer as it comes, then "saved" (or "problem"). */
function readAndSaveAsEvents(userId: string, pages: File[], language: ReaderLanguage) {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(stream) {
      const send = (event: ReadingEvent) => stream.enqueue(encoder.encode(eventAsLine(event)));
      try {
        const letterId = await readAndSave(userId, pages, language, (text) => send({ type: "text", text }));
        await keepPhotosIfWanted(userId, letterId, pages);
        send({ type: "saved", letterId });
      } catch (error) {
        send({ type: "problem", message: explainFailure(error) });
      } finally {
        stream.close();
      }
    },
  });
}

/** Reads the letter with Claude, then saves the reading and what it cost. Returns the letter's id. */
async function readAndSave(userId: string, pages: File[], language: ReaderLanguage, onText: (text: string) => void) {
  const startedAt = Date.now();
  const { reading, usage, costInDollars } = await readLetterLive(pages, language, onText);
  if (!reading) throw new Error("Claude's answer didn't match the reading schema");
  const version = promptVersion();
  return saveLetter(
    { userId, language, pageCount: pages.length, reading, promptVersion: version },
    { model: LETTER_READER_MODEL, promptVersion: version, usage, costInDollars, milliseconds: Date.now() - startedAt },
  );
}

/** Keeps the pages on disk only if the reader has switched "keep photos" on. */
async function keepPhotosIfWanted(userId: string, letterId: string, pages: File[]) {
  if (!(await settingsOf(userId)).keepPhotos) return;
  await notePageFiles(userId, letterId, await keepPhotos(userId, letterId, pages));
}
