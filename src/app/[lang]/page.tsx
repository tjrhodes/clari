/**
 * Home: the scan screen for a signed-in reader, otherwise a short
 * welcome with Google sign-in.
 */
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { ScanScreen } from "@/components/scan/ScanScreen";
import { SignInButton } from "@/components/SignInButton";
import { signedInUser } from "@/lib/auth/signed-in-user";
import { dictionary, pageLanguage, type Dictionary } from "@/lib/i18n/dictionary";

/** Waits for the sign-in check without holding up the rest of the page. */
export default function HomePage() {
  return <Suspense fallback={<Loading />}><ScanOrWelcome /></Suspense>;
}

/** Scan for readers who are signed in; welcome for everyone else. */
async function ScanOrWelcome() {
  const [language, words, user] = await Promise.all([pageLanguage(), dictionary(), signedInUser()]);
  if (user) return <ScanScreen language={language} words={words.scan} readingWords={words.reading} />;
  return <Welcome words={words.home} language={language} />;
}

/** What clari does, and the way in. */
function Welcome({ words, language }: { words: Dictionary["home"]; language: string }) {
  return (
    <main className="wrap py-16 space-y-6 max-w-2xl!">
      <h1 className="text-5xl text-(--rock)">{words.title}</h1>
      <p className="text-lg">{words.intro}</p>
      <SignInButton label={words.signIn} language={language} />
      <p className="text-sm text-(--mute)">{words.privacy}</p>
    </main>
  );
}
