/**
 * Every date coming up, across the reader's letters that aren't dealt with
 * yet, soonest first.
 */
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { PageHead } from "@/components/PageHead";
import { userOrSendHome } from "@/lib/auth/signed-in-user";
import { dictionary, pageLanguage, type Dictionary } from "@/lib/i18n/dictionary";
import { calendarTile, howFarAway, longDate } from "@/lib/i18n/formatting";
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
    <main>
      <PageHead title={words.deadlines.title} intro={words.deadlines.intro} />
      <div className="wrap py-6 md:py-8">
        {dates.length === 0 && <p className="text-lg">{words.deadlines.empty}</p>}
        <ul className="grid gap-4 md:grid-cols-2">
          {dates.map((keyDate) => <DateCard key={`${keyDate.letterId}-${keyDate.dateIndex}`} keyDate={keyDate} language={language} words={words.reading} />)}
        </ul>
      </div>
    </main>
  );
}

type DateCardProps = { keyDate: DateAhead; language: Language; words: Dictionary["reading"] };

/** A calendar tile with the day, then what it's for, how far away, which letter, and a calendar file. */
function DateCard({ keyDate, language, words }: DateCardProps) {
  return (
    <li className="flex gap-4 rounded-lg bg-(--mist) p-4">
      <CalendarTile date={keyDate.date} language={language} />
      <div className="min-w-0 space-y-1">
        <p className="text-lg font-medium">{keyDate.label}</p>
        <p className="text-sm text-(--mute)">{words.dateKinds[keyDate.kind]} · {howFarAway(keyDate.date, words.when)} · {longDate(keyDate.date, language)}</p>
        <p className="flex flex-wrap gap-x-4 text-sm">
          <Link href={`/${language}/letters/${keyDate.letterId}`}>{keyDate.sender}</Link>
          <a href={`/api/letters/${keyDate.letterId}/dates/${keyDate.dateIndex}`}>{words.addToCalendar}</a>
        </p>
      </div>
    </li>
  );
}

/** A small white page-a-day calendar: the month on a lichen strip, the day big below. */
function CalendarTile({ date, language }: { date: string; language: Language }) {
  const { day, month } = calendarTile(date, language);
  return (
    <div className="w-16 shrink-0 self-start overflow-hidden rounded-md bg-white text-center shadow-sm">
      <p className="bg-(--lichen) py-0.5 font-cond text-sm text-(--rock) uppercase">{month}</p>
      <p className="py-1 font-cond text-3xl text-(--ink)">{day}</p>
    </div>
  );
}
