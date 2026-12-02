/**
 * Every date coming up, across the reader's letters that aren't dealt with
 * yet, soonest first.
 */
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { userOrSendHome } from "@/lib/auth/signed-in-user";
import { dictionary, pageLanguage, type Dictionary } from "@/lib/i18n/dictionary";
import { howFarAway, longDate } from "@/lib/i18n/formatting";
import type { Language } from "@/lib/i18n/languages";
import { todayInItaly } from "@/lib/letter/today";
import { datesAheadIn, type DateAhead } from "@/lib/letters/dates-ahead";
import { openLettersOf } from "@/lib/letters/letters-store";
import { readingIn } from "@/lib/letters/reading-in-language";

export default function DeadlinesPage() {
  return <Suspense fallback={<Loading />}><DatesAhead /></Suspense>;
}

/** Loads the dates ahead and lists them. */
async function DatesAhead() {
  const [language, words] = await Promise.all([pageLanguage(), dictionary()]);
  const user = await userOrSendHome(language);
  const open = await openLettersOf(user.id);
  const withReadings = await Promise.all(open.map(async (letter) => ({ letter, reading: await readingIn(letter, language) })));
  const dates = datesAheadIn(withReadings, todayInItaly());
  return (
    <main className="wrap py-8 space-y-6 max-w-2xl!">
      <h1 className="text-4xl">{words.deadlines.title}</h1>
      {dates.length === 0 && <p>{words.deadlines.empty}</p>}
      <ul className="space-y-4">{dates.map((keyDate) => <DateRow key={`${keyDate.letterId}-${keyDate.dateIndex}`} keyDate={keyDate} language={language} words={words.reading} />)}</ul>
    </main>
  );
}

type DateRowProps = { keyDate: DateAhead; language: Language; words: Dictionary["reading"] };

/** The date, how far away, what it's for, which letter, and a calendar file. */
function DateRow({ keyDate, language, words }: DateRowProps) {
  return (
    <li className="border-l-4 border-(--lichen) pl-3">
      <p><strong>{longDate(keyDate.date, language)}</strong> · {words.dateKinds[keyDate.kind]} · {howFarAway(keyDate.date, words.when)}</p>
      <p>{keyDate.label}</p>
      <p className="text-sm space-x-4">
        <Link href={`/${language}/letters/${keyDate.letterId}`}>{keyDate.sender}</Link>
        <a href={`/api/letters/${keyDate.letterId}/dates/${keyDate.dateIndex}`}>{words.addToCalendar}</a>
      </p>
    </li>
  );
}
