/**
 * Loads and checks an eval file, so a typo in it fails loudly at the start.
 */
import { readFile } from "node:fs/promises";
import { EvalSuite } from "./eval-case";

/** Reads the eval file and checks it against the EvalSuite schema. */
export async function loadEvalSuite(casesFile: string): Promise<EvalSuite> {
  return EvalSuite.parse(JSON.parse(await readFile(casesFile, "utf8")));
}
