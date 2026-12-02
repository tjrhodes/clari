/**
 * The letter's dates (with how far away each is, and a calendar file once
 * saved) and its amounts. Each shows the sentence it came from on request.
 */
import { euros, howFarAway, longDate } from "@/lib/i18n/formatting";
import { daysFromTodayTo } from "@/lib/letter/today";
import { fill } from "@/lib/i18n/languages";
import type { DeadlineRule } from "@/lib/letter/letter-reading";
import type { DeepPartial } from "@/lib/util/deep-partial";
import type { ReadingViewProps } from "./ReadingView";
import { AddToGoogleButton } from "./AddToGoogleButton";

/** Every date in the letter, in the order Claude listed them. */
export function KeyDates({ reading, words, language, letterId, inGoogleCalendar = [] }: ReadingViewProps) {
  const dates = (reading.keyDates ?? []).filter((keyDate) => keyDate?.date && keyDate.label);
  if (dates.length === 0) return null;
  return (
    <section className="space-y-3">
      <h2 className="text-xl">{words.dates}</h2>
      <ul className="space-y-3">
        {dates.map((keyDate, index) => (
          <li key={index} className="border-l-4 border-(--lichen) pl-3">
            <p><strong>{longDate(keyDate!.date!, language)}</strong> · {keyDate!.kind && words.dateKinds[keyDate!.kind]} · {howFarAway(keyDate!.date!, words.when)}</p>
            <p>{keyDate!.label}{keyDate!.confidence === "low" && <em className="text-(--ember)"> ({words.unsure})</em>}</p>
            <HowItWasCounted rule={keyDate!.countedFrom} words={words} language={language} />
            <FromTheLetter quote={keyDate!.sourceQuote} label={words.fromTheLetter} />
            {letterId && daysFromTodayTo(keyDate!.date!) >= 0 && (
              <p className="flex flex-wrap gap-x-4">
                <AddToGoogleButton letterId={letterId} index={index} alreadyAdded={inGoogleCalendar.includes(index)} words={words} />
                <a href={`/api/letters/${letterId}/dates/${index}`} className="text-sm">{words.addToCalendar}</a>
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Every amount in the letter, with what kind of amount it is. */
export function Amounts({ reading, words, language }: ReadingViewProps) {
  const amounts = (reading.amounts ?? []).filter((amount) => amount?.euros !== undefined && amount.label);
  if (amounts.length === 0) return null;
  return (
    <section className="space-y-3">
      <h2 className="text-xl">{words.amounts}</h2>
      <ul className="space-y-3">
        {amounts.map((amount, index) => (
          <li key={index} className="border-l-4 border-(--slate) pl-3">
            <p><strong>{euros(amount!.euros!, language)}</strong>{amount!.kind && ` · ${words.amountKinds[amount!.kind]}`}</p>
            <p>{amount!.label}</p>
            <FromTheLetter quote={amount!.sourceQuote} label={words.fromTheLetter} />
          </li>
        ))}
      </ul>
    </section>
  );
}

type HowItWasCountedProps = { rule?: DeepPartial<DeadlineRule> | null; words: ReadingViewProps["words"]; language: ReadingViewProps["language"] };

/** "Worked out by clari: 60 days from 30 June 2026", once the rule is complete. */
function HowItWasCounted({ rule, words, language }: HowItWasCountedProps) {
  if (!rule?.startDate || !rule.amount || !rule.unit) return null;
  const counting = fill(words.workedOut, { amount: rule.amount, unit: words.units[rule.unit], date: longDate(rule.startDate, language) });
  return <p className="text-sm text-(--mute)">{counting}{rule.augustBreakApplies && `, ${words.augustBreak}`}</p>;
}

/** The exact Italian sentence a value came from, folded away until asked for. */
function FromTheLetter({ quote, label }: { quote?: string; label: string }) {
  if (!quote) return null;
  return (
    <details className="text-sm text-(--mute)">
      <summary className="cursor-pointer">{label}</summary>
      <blockquote lang="it" className="italic">“{quote}”</blockquote>
    </details>
  );
}
