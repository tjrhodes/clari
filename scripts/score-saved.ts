/**
 * Scores readings that were already saved (by read-letters), without
 * calling Claude again. Handy after changing the expected answers.
 *
 * Usage:
 *   npm run score-saved -- <cases.json> <readings folder>
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { EvalCase, EvalSuite } from "../src/lib/evals/eval-case";
import { reportAsMarkdown } from "../src/lib/evals/eval-report";
import { loadEvalSuite } from "../src/lib/evals/load-suite";
import { scoreReading } from "../src/lib/evals/score-reading";

/** Scores every case against its saved reading and prints the report. */
async function scoreSavedReadings(): Promise<void> {
  const [casesFile, readingsFolder] = process.argv.slice(2);
  const suite = await loadEvalSuite(casesFile);
  const outcomes = await Promise.all(suite.cases.map((evalCase) => scoreOne(evalCase, suite, readingsFolder)));
  const run = { title: `Saved readings in ${path.basename(readingsFolder)}`, promptVersion: "as saved", today: suite.today };
  console.log(reportAsMarkdown(outcomes, run));
}

/** Loads the saved reading for one case (saved as "<file>.json") and scores it. */
async function scoreOne(evalCase: EvalCase, suite: EvalSuite, readingsFolder: string) {
  const saved = JSON.parse(await readFile(path.join(readingsFolder, `${evalCase.file}.json`), "utf8"));
  const checks = scoreReading(saved.reading, evalCase, suite.summaryMustNeverMention);
  return { file: evalCase.file, checks, costInDollars: saved.costInDollars };
}

scoreSavedReadings();
