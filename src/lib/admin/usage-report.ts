/**
 * Numbers about every Claude call clari has made: how many, what they
 * cost, how long they took, per prompt version. Only numbers: the admin
 * page never shows anyone's letters.
 */
import { database } from "../db/mongo";
import type { StoredAnalysis } from "../letters/letters-store";

/** Totals for a group of readings. */
export type UsageTotals = { readings: number; totalDollars: number; averageDollars: number; averageSeconds: number };

/** One recent reading, as numbers. */
export type RecentReading = Pick<StoredAnalysis, "createdAt" | "model" | "promptVersion" | "costInDollars" | "milliseconds"> & {
  inputTokens: number;
  outputTokens: number;
};

const analyses = () => database.collection<StoredAnalysis>("analyses");

/** How to sum up a group of readings, in MongoDB's terms. */
const TOTALS = {
  readings: { $sum: 1 },
  totalDollars: { $sum: "$costInDollars" },
  averageDollars: { $avg: "$costInDollars" },
  averageSeconds: { $avg: { $divide: ["$milliseconds", 1000] } },
};

/** Totals across every reading ever made (all zero if there are none yet). */
export async function overallUsage(): Promise<UsageTotals> {
  const [totals] = await analyses().aggregate<UsageTotals>([{ $group: { _id: null, ...TOTALS } }]).toArray();
  return totals ?? { readings: 0, totalDollars: 0, averageDollars: 0, averageSeconds: 0 };
}

/** Totals per prompt version, newest version first. */
export function usageByPromptVersion() {
  return analyses()
    .aggregate<UsageTotals & { _id: string; lastUsed: Date }>([
      { $group: { _id: "$promptVersion", lastUsed: { $max: "$createdAt" }, ...TOTALS } },
      { $sort: { lastUsed: -1 } },
    ])
    .toArray();
}

/** The latest readings, newest first. */
export function recentReadings(howMany = 20) {
  return analyses()
    .find({}, { sort: { createdAt: -1 }, limit: howMany })
    .project<RecentReading>({
      _id: 0, createdAt: 1, model: 1, promptVersion: 1, costInDollars: 1, milliseconds: 1,
      inputTokens: "$usage.input_tokens", outputTokens: "$usage.output_tokens",
    })
    .toArray();
}
