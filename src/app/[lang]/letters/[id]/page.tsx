/**
 * One saved letter: its reading, calendar files for its dates, and the
 * "dealt with" switch.
 */
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { ReadingView } from "@/components/reading/ReadingView";
import { userOrSendHome } from "@/lib/auth/signed-in-user";
import { dictionary, pageLanguage } from "@/lib/i18n/dictionary";
import { letterOf } from "@/lib/letters/letters-store";
import { DoneButton } from "./DoneButton";

export default function LetterPage({ params }: PageProps<"/[lang]/letters/[id]">) {
  return <Suspense fallback={<Loading />}><SavedLetter params={params} /></Suspense>;
}

/** Loads the reader's letter (not found if it isn't theirs) and shows it. */
async function SavedLetter({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, language, words] = await Promise.all([params, pageLanguage(), dictionary()]);
  const user = await userOrSendHome(language);
  const letter = await letterOf(user.id, id);
  if (!letter) notFound();
  return (
    <main className="wrap py-8 space-y-6 max-w-2xl!">
      <ReadingView reading={letter.reading} words={words.reading} language={language} letterId={id} />
      <DoneButton letterId={id} done={letter.done} labels={words.letters} />
    </main>
  );
}
