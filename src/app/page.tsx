/**
 * clari's home page. For now it only points at the milestone 1 spikes.
 */
import Link from "next/link";

/** The two experiments of milestone 1, with what each one proves. */
export default function Home() {
  return (
    <main className="mx-auto max-w-xl p-8 space-y-6">
      <h1 className="text-3xl font-semibold">clari</h1>
      <p>Milestone 1 spikes:</p>
      <ul className="list-disc pl-6 space-y-2">
        <li><Link className="underline" href="/spike/letter">Read a letter with Claude</Link></li>
        <li><Link className="underline" href="/spike/waves/one">Ghost page transition</Link></li>
      </ul>
    </main>
  );
}
