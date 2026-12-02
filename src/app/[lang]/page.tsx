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
  if (user) return <ScanScreen language={language} words={words.scan} cameraWords={words.camera} readingWords={words.reading} />;
  return <Welcome words={words.home} language={language} />;
}

/** What clari does, and the way in. */
function Welcome({ words, language }: { words: Dictionary["home"]; language: string }) {
  return (
    <main>
      <section className="bg-(--rock) text-white">
        <div className="wrap max-w-3xl! space-y-6 py-14">
          <h1 className="text-5xl text-white md:text-6xl">{words.title}</h1>
          <p className="text-lg text-white/85">{words.intro}</p>
          <SignInButton label={words.signIn} language={language} />
        </div>
      </section>
      <section className="wrap max-w-3xl! grid gap-4 py-10 md:grid-cols-3">
        {words.steps.map((step, number) => <Step key={step.title} number={number + 1} {...step} />)}
      </section>
      <p className="wrap max-w-3xl! text-sm text-(--mute)">{words.privacy}</p>
    </main>
  );
}

/** One of the three steps, numbered, with a lichen edge. */
function Step({ number, title, text }: { number: number; title: string; text: string }) {
  return (
    <div className="rounded-(--radius) border-t-4 border-(--lichen) bg-(--mist) p-5">
      <p className="font-cond text-sm text-(--mute)">{number}</p>
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-1">{text}</p>
    </div>
  );
}
