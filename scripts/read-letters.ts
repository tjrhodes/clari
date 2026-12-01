/**
 * Reads every document in a folder with the same engine the app uses,
 * and saves each reading as JSON in an output folder.
 *
 * Usage:
 *   npx tsx --env-file=.env.local scripts/read-letters.ts <letters folder> <output folder> [en|it]
 *
 * Documents already read are skipped, so an interrupted run can be resumed.
 * Keep both folders OUTSIDE the repo: real letters hold personal data.
 */
import { access, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { readLetter } from "../src/lib/letter/read-letter";
import { ReaderLanguage } from "../src/lib/letter/letter-reading";

/** File endings the engine can read, and the type each one is sent as. */
const FILE_TYPES: Record<string, string> = {
  ".pdf": "application/pdf", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
};

/** Reads every readable document in the folder, one at a time. */
async function readEveryLetter(): Promise<void> {
  const [lettersFolder, outputFolder, languageWanted] = process.argv.slice(2);
  const language = ReaderLanguage.catch("en").parse(languageWanted);
  await mkdir(outputFolder, { recursive: true });
  const names = (await readdir(lettersFolder)).filter((name) => typeOf(name)).sort();
  for (const name of names) await readOneLetter(name, lettersFolder, outputFolder, language);
}

/** Reads one document and saves its reading, unless it was read before. */
async function readOneLetter(name: string, lettersFolder: string, outputFolder: string, language: ReaderLanguage) {
  const savedReading = path.join(outputFolder, `${name}.json`);
  if (await alreadyExists(savedReading)) return console.log(`skipped (already read): ${name}`);
  try {
    const page = new File([await readFile(path.join(lettersFolder, name))], name, { type: typeOf(name) });
    const result = await readLetter([page], language);
    await writeFile(savedReading, JSON.stringify(result, null, 2));
    console.log(`read: ${name} ($${result.costInDollars.toFixed(4)})`);
  } catch (error) {
    console.error(`FAILED: ${name}:`, error instanceof Error ? error.message : error);
  }
}

/** The type a file is sent as, worked out from its ending; undefined if unreadable. */
function typeOf(name: string): string | undefined {
  return FILE_TYPES[path.extname(name).toLowerCase()];
}

/** True if a file is already there. */
async function alreadyExists(file: string): Promise<boolean> {
  return access(file).then(() => true, () => false);
}

readEveryLetter();
