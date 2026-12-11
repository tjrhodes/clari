/**
 * The three steps (photograph it, understand it, act on it): on the
 * welcome page, and beside the scan panels on a computer.
 */
import type { Dictionary } from "@/lib/i18n/dictionary";

/** The steps in a row on wider screens, one under another on phones. */
export function Steps({ steps }: { steps: Dictionary["home"]["steps"] }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {steps.map((step, number) => <Step key={step.title} number={number + 1} {...step} />)}
    </div>
  );
}

/** One step, numbered, with a lichen edge. */
function Step({ number, title, text }: { number: number; title: string; text: string }) {
  return (
    <div className="rounded-(--radius) border-t-4 border-(--lichen) bg-(--mist) p-5">
      <p className="font-cond text-sm text-(--mute)">{number}</p>
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-1">{text}</p>
    </div>
  );
}
