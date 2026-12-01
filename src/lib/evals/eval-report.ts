/**
 * Turns scored cases into a short Markdown report: totals first,
 * then one line per document with whatever failed.
 */
import type { Check } from "./score-reading";

/** What happened to one document in an eval run. */
export type CaseOutcome = { file: string; checks: Check[]; costInDollars: number };

/** Run details shown at the top of the report. */
export type RunDetails = { title: string; promptVersion: string; today: string };

/** The whole report as Markdown. */
export function reportAsMarkdown(outcomes: CaseOutcome[], run: RunDetails): string {
  const casesPassed = outcomes.filter(caseFullyPassed).length;
  const checks = outcomes.flatMap((outcome) => outcome.checks);
  const cost = outcomes.reduce((total, outcome) => total + outcome.costInDollars, 0);
  return [
    `# ${run.title}`,
    `Prompt version ${run.promptVersion} · documents read as on ${run.today}`,
    "",
    `**${casesPassed}/${outcomes.length} documents fully right** · ${checks.filter((check) => check.passed).length}/${checks.length} checks · cost $${cost.toFixed(2)}`,
    "",
    "| Document | Result | What failed |",
    "| --- | --- | --- |",
    ...outcomes.map(reportLine),
  ].join("\n");
}

/** True when every check on this document passed. */
function caseFullyPassed(outcome: CaseOutcome): boolean {
  return outcome.checks.every((check) => check.passed);
}

/** One table row: the document, pass or fail, and each failed check with its detail. */
function reportLine(outcome: CaseOutcome): string {
  const failed = outcome.checks.filter((check) => !check.passed);
  const whatFailed = failed.map((check) => `${check.name}: ${check.detail}`).join("; ");
  return `| ${outcome.file} | ${failed.length ? "✗" : "✓"} | ${whatFailed} |`;
}
