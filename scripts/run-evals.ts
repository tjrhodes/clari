/**
 * Runs the eval set: reads every document with Claude, scores each reading
 * against the expected answers, and saves a report plus the raw readings.
 *
 * Usage:
 *   npm run evals -- <cases.json> <letters folder> <results folder>
 *
 * Real letters hold personal data: keep all three paths OUTSIDE the repo.
 * Costs about $0.03 per document.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { EvalCase, EvalSuite } from "../src/lib/evals/eval-case";
import { reportAsMarkdown, type CaseOutcome } from "../src/lib/evals/eval-report";
import { loadEvalSuite } from "../src/lib/evals/load-suite";
import { scoreReading } from "../src/lib/evals/score-reading";
import { promptVersion } from "../src/lib/letter/prompt-version";
import { readLetter } from "../src/lib/letter/read-letter";

/** How many documents are read at the same time: faster, but kind to rate limits. */
const READ_AT_ONCE = 3;

/** Reads, scores and reports on every case in the eval file. */
async function runEvals(): Promise<void> {
  const [casesFile, lettersFolder, resultsFolder] = process.argv.slice(2);
  const suite = await loadEvalSuite(casesFile);
  const outcomes: (CaseOutcome & { reading: unknown })[] = [];
  for (let start = 0; start < suite.cases.length; start += READ_AT_ONCE) {
    const group = suite.cases.slice(start, start + READ_AT_ONCE);
    outcomes.push(...(await Promise.all(group.map((evalCase) => runOneCase(evalCase, suite, lettersFolder)))));
  }
  await saveRun(resultsFolder, suite, outcomes);
}

/** Reads one document and scores it. A failed read counts as one failed check. */
async function runOneCase(evalCase: EvalCase, suite: EvalSuite, lettersFolder: string) {
  try {
    const bytes = await readFile(path.join(lettersFolder, evalCase.file));
    const page = new File([bytes], evalCase.file, { type: "application/pdf" });
    const { reading, costInDollars } = await readLetter([page], suite.language, suite.today);
    if (!reading) throw new Error("Claude's answer didn't match the schema");
    console.log(`read: ${evalCase.file}`);
    return { file: evalCase.file, reading, costInDollars, checks: scoreReading(reading, evalCase, suite.summaryMustNeverMention) };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { file: evalCase.file, reading: null, costInDollars: 0, checks: [{ name: "read", passed: false, detail }] };
  }
}

/** Saves the report and the readings in a new folder named after the time and prompt version. */
async function saveRun(resultsFolder: string, suite: EvalSuite, outcomes: (CaseOutcome & { reading: unknown })[]) {
  const version = promptVersion();
  const runFolder = path.join(resultsFolder, `${new Date().toISOString().slice(0, 16).replace(":", "")}-${version}`);
  const report = reportAsMarkdown(outcomes, { title: "clari eval run", promptVersion: version, today: suite.today });
  await mkdir(runFolder, { recursive: true });
  await writeFile(path.join(runFolder, "report.md"), report);
  await writeFile(path.join(runFolder, "readings.json"), JSON.stringify(outcomes, null, 2));
  console.log(`\n${report}\n\nSaved in ${runFolder}`);
}

runEvals();
