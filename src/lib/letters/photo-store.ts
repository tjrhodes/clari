/**
 * Keeps the photos (or PDF) of a letter on disk, only for readers who
 * switched "keep photos" on. Each letter's pages live in their own folder:
 *   <CLARI_PHOTO_FOLDER>/<user id>/<letter id>/<page number>.<jpg|png|webp|pdf>
 * Deleting a letter (or an account) deletes its folder.
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/** Where photos go: set CLARI_PHOTO_FOLDER on the server (outside the app's folder). */
const PHOTO_FOLDER = process.env.CLARI_PHOTO_FOLDER ?? "storage/photos";

/** File ending for each kind of page, and back. */
const ENDINGS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "application/pdf": "pdf" };
const TYPES = Object.fromEntries(Object.entries(ENDINGS).map(([type, ending]) => [ending, type]));

/** The folder for one letter's pages (or all of one user's letters). Ids are checked to be plain. */
function folderFor(userId: string, letterId = ""): string {
  if (!/^[\w-]+$/.test(userId) || !/^[\w-]*$/.test(letterId)) throw new Error("Unexpected id");
  // turbopackIgnore: the photo folder is data, not code, so the build mustn't try to trace it.
  return path.join(/* turbopackIgnore: true */ PHOTO_FOLDER, userId, letterId);
}

/** Saves the pages and returns their file names, in order. */
export async function keepPhotos(userId: string, letterId: string, pages: File[]): Promise<string[]> {
  const folder = folderFor(userId, letterId);
  await mkdir(/* turbopackIgnore: true */ folder, { recursive: true });
  const names = pages.map((page, index) => `${index + 1}.${ENDINGS[page.type] ?? "bin"}`);
  await Promise.all(pages.map(async (page, index) => writeFile(/* turbopackIgnore: true */ path.join(folder, names[index]), Buffer.from(await page.arrayBuffer()))));
  return names;
}

/** One kept page, with its type, or null if it isn't there. */
export async function keptPhoto(userId: string, letterId: string, name: string) {
  if (!/^\d+\.\w+$/.test(name)) return null;
  const bytes = await readFile(/* turbopackIgnore: true */ path.join(folderFor(userId, letterId), name)).catch(() => null);
  return bytes && { bytes, type: TYPES[name.split(".")[1]] ?? "application/octet-stream" };
}

/** Deletes one letter's pages, or (without a letter id) all of a user's. */
export async function forgetPhotos(userId: string, letterId = ""): Promise<void> {
  await rm(/* turbopackIgnore: true */ folderFor(userId, letterId), { recursive: true, force: true });
}
