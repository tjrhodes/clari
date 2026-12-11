/**
 * The reader's letters, newest first, each linking to its reading.
 */
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { userOrSendHome } from "@/lib/auth/signed-in-user";
import { dictionary, pageLanguage, type Dictionary } from "@/lib/i18n/dictionary";
import { longDate } from "@/lib/i18n/formatting";
import type { Language } from "@/lib/i18n/languages";
import { lettersOf, type StoredLetter } from "@/lib/letters/letters-store";
import { Badges } from "@/components/reading/Badges";
import { PageHead } from "@/components/PageHead";

export default function LettersPage() {
  return <Suspense fallback={<Loading />}><LetterList /></Suspense>;
}

/** Loads the signed-in reader's letters and lists them. */
async function LetterList() {
  const [language, words] = await Promise.all([pageLanguage(), dictionary()]);
  const user = await userOrSendHome(language);
  const letters = await lettersOf(user.id);
  return (
    <main>
      <PageHead title={words.letters.title} intro={letters.length > 0 ? words.letters.intro : undefined} />
      <div className="wrap py-6 md:py-8">
        {letters.length === 0 && <NoLettersYet language={language} words={words} />}
        <ul className="grid gap-4 md:grid-cols-2">
          {letters.map((letter) => <LetterCard key={letter._id.toHexString()} letter={letter} language={language} words={words} />)}
        </ul>
      </div>
    </main>
  );
}

/** With nothing scanned yet: say so, and offer the way to scan. */
function NoLettersYet({ language, words }: { language: Language; words: Dictionary }) {
  return (
    <div className="space-y-4">
      <p className="text-lg">{words.letters.empty}</p>
      <Link href={`/${language}`} className="inline-block rounded-(--radius) bg-(--rock) px-6 py-3 text-white! no-underline hover:bg-(--slate)">{words.scan.title}</Link>
    </div>
  );
}

/** The card's left edge, in the priority's lichen colour (as on the priority label). */
const PRIORITY_EDGES = { low: "border-l-(--stone)", medium: "border-l-(--amber)", high: "border-l-(--ember)" } as const;

type LetterCardProps = { letter: StoredLetter; language: Language; words: Dictionary };

/** A card: when it was scanned, sender, kind of letter, priority, and whether it's dealt with. */
function LetterCard({ letter, language, words }: LetterCardProps) {
  const { reading } = letter;
  return (
    <li className={letter.done ? "opacity-60" : ""}>
      <Link href={`/${language}/letters/${letter._id.toHexString()}`}
        className={`block h-full space-y-1 rounded-lg border-l-4 bg-(--mist) p-5 no-underline transition hover:-translate-y-0.5 hover:shadow-md ${PRIORITY_EDGES[reading.priority]}`}>
        <span className="block text-sm text-(--mute)">{longDate(letter.createdAt.toISOString().slice(0, 10), language)}{letter.done && ` · ${words.letters.done}`}</span>
        <span className="block font-cond text-2xl text-(--ink)">{reading.sender}</span>
        <span className="block text-(--mute)">{reading.letterType}</span>
        <div className="pt-2"><Badges reading={letter.done ? { ...reading, needsActionNow: undefined } : reading} words={words.reading} /></div>
      </Link>
    </li>
  );
}
