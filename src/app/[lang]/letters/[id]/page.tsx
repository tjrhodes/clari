/**
 * One saved letter: who sent it in the title band, its reading, calendar
 * files for its dates, and the "dealt with" and "delete" buttons.
 */
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { BackLink, PageHead } from "@/components/PageHead";
import { Badges } from "@/components/reading/Badges";
import { ReadingView } from "@/components/reading/ReadingView";
import { userOrSendHome } from "@/lib/auth/signed-in-user";
import { dictionary, pageLanguage, type Dictionary } from "@/lib/i18n/dictionary";
import type { Language } from "@/lib/i18n/languages";
import { letterOf } from "@/lib/letters/letters-store";
import { readingIn } from "@/lib/letters/reading-in-language";
import { DeleteLetterButton, DoneButton } from "./DoneButton";

export default function LetterPage({ params }: PageProps<"/[lang]/letters/[id]">) {
  return <Suspense fallback={<Loading />}><SavedLetter params={params} /></Suspense>;
}

/** Loads the reader's letter (not found if it isn't theirs) and shows it. */
async function SavedLetter({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, language, words] = await Promise.all([params, pageLanguage(), dictionary()]);
  const user = await userOrSendHome(language);
  const letter = await letterOf(user.id, id);
  if (!letter) notFound();
  const reading = await readingIn(letter, language);
  return (
    <main>
      <PageHead title={reading.sender} intro={reading.letterType} back={<BackLink href={`/${language}/letters`} label={words.letters.back} />}>
        <Badges reading={reading} words={words.reading} />
      </PageHead>
      <div className="wrap space-y-8 py-6 md:py-8">
        <ReadingView reading={reading} words={words.reading} language={language} letterId={id} titled={false}
          inGoogleCalendar={Object.keys(letter.googleEventIds ?? {}).map(Number)}
          panelExtra={<LetterButtons letterId={id} done={letter.done} language={language} words={words} />} />
        <KeptPages letterId={id} pageFiles={letter.pageFiles} title={words.letters.photos} />
      </div>
    </main>
  );
}

type LetterButtonsProps = { letterId: string; done: boolean; language: Language; words: Dictionary };

/** "Dealt with" and "delete": under the what-to-do panel on a big screen, at the end on a phone. */
function LetterButtons({ letterId, done, language, words }: LetterButtonsProps) {
  return (
    <section className="space-y-3 border-t border-(--line) pt-5 md:border-0 md:pt-0">
      <h2 className="text-xl">{words.letters.actions}</h2>
      <p className="flex flex-wrap gap-3">
        <DoneButton letterId={letterId} done={done} labels={words.letters} />
        <DeleteLetterButton letterId={letterId} language={language} labels={{ ...words.letters, cancel: words.settings.cancel }} />
      </p>
    </section>
  );
}

/** Thumbnails of the kept pages (only for readers who keep photos), each opening the full page. */
function KeptPages({ letterId, pageFiles, title }: { letterId: string; pageFiles?: string[]; title: string }) {
  if (!pageFiles?.length) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-xl">{title}</h2>
      <ul className="flex gap-3 overflow-x-auto">
        {pageFiles.map((name) => <KeptPage key={name} url={`/api/letters/${letterId}/pages/${name}`} name={name} />)}
      </ul>
    </section>
  );
}

/** One kept page: a thumbnail for a photo, a "PDF" tile for a PDF. */
function KeptPage({ url, name }: { url: string; name: string }) {
  const isPdf = name.endsWith(".pdf");
  return (
    <li className="shrink-0">
      <a href={url} target="_blank" rel="noopener">
        {/* eslint-disable-next-line @next/next/no-img-element -- private, signed-in pages: nothing for next/image to optimise */}
        {isPdf ? <span className="grid h-32 w-24 place-items-center rounded border border-(--line)">PDF</span> : <img src={url} alt={name} className="h-32 w-24 rounded border border-(--line) object-cover" />}
      </a>
    </li>
  );
}
