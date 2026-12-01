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

export default function LettersPage() {
  return <Suspense fallback={<Loading />}><LetterList /></Suspense>;
}

/** Loads the signed-in reader's letters and lists them. */
async function LetterList() {
  const [language, words] = await Promise.all([pageLanguage(), dictionary()]);
  const user = await userOrSendHome(language);
  const letters = await lettersOf(user.id);
  return (
    <main className="wrap py-8 space-y-6 max-w-2xl!">
      <h1 className="text-4xl">{words.letters.title}</h1>
      {letters.length === 0 && <p>{words.letters.empty}</p>}
      <ul className="divide-y divide-(--line)">
        {letters.map((letter) => <LetterRow key={letter._id.toHexString()} letter={letter} language={language} words={words} />)}
      </ul>
    </main>
  );
}

type LetterRowProps = { letter: StoredLetter; language: Language; words: Dictionary };

/** Sender, kind of letter, when it was scanned, and whether it's dealt with. */
function LetterRow({ letter, language, words }: LetterRowProps) {
  const { reading } = letter;
  return (
    <li className="py-4">
      <Link href={`/${language}/letters/${letter._id.toHexString()}`} className="text-xl">{reading.sender}</Link>
      <p className="text-(--mute)">
        {reading.letterType} · {longDate(letter.createdAt.toISOString().slice(0, 10), language)}
        {letter.done ? ` · ${words.letters.done}` : reading.needsActionNow ? ` · ${words.reading.actionNeeded}` : ""}
      </p>
    </li>
  );
}
