/**
 * The admin page: what clari's readings cost and how long they take,
 * overall, per prompt version, and for the latest ones. Only for the
 * addresses in ADMIN_EMAILS; to anyone else it doesn't exist.
 */
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { PageHead } from "@/components/PageHead";
import { isAdmin } from "@/lib/admin/is-admin";
import { overallUsage, recentReadings, usageByPromptVersion, type UsageTotals } from "@/lib/admin/usage-report";
import { userOrSendHome } from "@/lib/auth/signed-in-user";
import { dictionary, pageLanguage, type Dictionary } from "@/lib/i18n/dictionary";

export default function AdminPage() {
  return <Suspense fallback={<Loading />}><UsageNumbers /></Suspense>;
}

/** Checks the reader is an admin, then loads and shows the numbers. */
async function UsageNumbers() {
  const [language, words] = await Promise.all([pageLanguage(), dictionary()]);
  const user = await userOrSendHome(language);
  if (!isAdmin(user.email)) notFound();
  const [overall, byVersion, recent] = await Promise.all([overallUsage(), usageByPromptVersion(), recentReadings()]);
  return (
    <main>
      <PageHead title={words.admin.title} />
      <div className="wrap space-y-8 py-6 md:py-8">
        <Totals totals={overall} words={words.admin} />
        <VersionTable rows={byVersion} words={words.admin} />
        <RecentTable rows={recent} words={words.admin} />
      </div>
    </main>
  );
}

/** Four big numbers across every reading. */
function Totals({ totals, words }: { totals: UsageTotals; words: Dictionary["admin"] }) {
  const figure = (label: string, value: string) => (
    <div className="rounded-(--radius) bg-(--mist) p-4"><p className="text-sm text-(--mute)">{label}</p><p className="font-cond text-3xl">{value}</p></div>
  );
  return (
    <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {figure(words.readings, String(totals.readings))}
      {figure(words.totalCost, dollars(totals.totalDollars))}
      {figure(words.averageCost, dollars(totals.averageDollars))}
      {figure(words.averageTime, seconds(totals.averageSeconds))}
    </section>
  );
}

type VersionRow = UsageTotals & { _id: string; lastUsed: Date };

/** One row per prompt version: did a prompt change make readings cheaper or slower? */
function VersionTable({ rows, words }: { rows: VersionRow[]; words: Dictionary["admin"] }) {
  return (
    <Table title={words.byVersion} headings={[words.version, words.readings, words.averageCost, words.averageTime, words.lastUsed]}
      rows={rows.map((row) => [row._id, String(row.readings), dollars(row.averageDollars), seconds(row.averageSeconds), shortDate(row.lastUsed)])} />
  );
}

/** The latest readings, as numbers only. */
function RecentTable({ rows, words }: { rows: Awaited<ReturnType<typeof recentReadings>>; words: Dictionary["admin"] }) {
  return (
    <Table title={words.recent} headings={[words.when, words.version, words.tokens, words.cost, words.time]}
      rows={rows.map((row) => [shortDate(row.createdAt), row.promptVersion, `${row.inputTokens} / ${row.outputTokens}`, dollars(row.costInDollars), seconds(row.milliseconds / 1000)])} />
  );
}

/** A plain titled table. */
function Table({ title, headings, rows }: { title: string; headings: string[]; rows: string[][] }) {
  return (
    <section className="space-y-2 overflow-x-auto">
      <h2 className="text-xl">{title}</h2>
      <table className="w-full text-left text-sm">
        <thead><tr>{headings.map((heading) => <th key={heading} className="border-b border-(--line) py-2 pr-4 font-medium">{heading}</th>)}</tr></thead>
        <tbody>{rows.map((cells, i) => <tr key={i}>{cells.map((cell, j) => <td key={j} className="border-b border-(--line) py-2 pr-4">{cell}</td>)}</tr>)}</tbody>
      </table>
    </section>
  );
}

const dollars = (amount: number) => `$${amount.toFixed(amount < 1 ? 4 : 2)}`;
const seconds = (amount: number) => `${amount.toFixed(1)} s`;
const shortDate = (date: Date) => date.toISOString().slice(0, 16).replace("T", " ");
