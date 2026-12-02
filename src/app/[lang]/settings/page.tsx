/**
 * Settings: whether to keep letter photos, a link to the privacy page,
 * and deleting the account with everything in it.
 */
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { userOrSendHome } from "@/lib/auth/signed-in-user";
import { dictionary, pageLanguage } from "@/lib/i18n/dictionary";
import { settingsOf } from "@/lib/settings/settings-store";
import { SignOutButton } from "@/components/SignOutButton";
import { DeleteEverythingButton, KeepPhotosSwitch } from "./SettingsControls";

export default function SettingsPage() {
  return <Suspense fallback={<Loading />}><ReaderSettings /></Suspense>;
}

/** Loads the reader's settings and shows them. */
async function ReaderSettings() {
  const [language, words] = await Promise.all([pageLanguage(), dictionary()]);
  const user = await userOrSendHome(language);
  const { keepPhotos } = await settingsOf(user.id);
  return (
    <main className="wrap py-8 space-y-8 max-w-2xl!">
      <h1 className="text-4xl">{words.settings.title}</h1>
      <KeepPhotosSwitch keepPhotos={keepPhotos} words={words.settings} />
      <p className="flex flex-wrap gap-3">
        <Link href={`/${language}/privacy`} className={SECONDARY_BUTTON}>{words.settings.privacy}</Link>
        <Link href={`/${language}/terms`} className={SECONDARY_BUTTON}>{words.terms.title}</Link>
      </p>
      <p className="md:hidden"><SignOutButton label={words.nav.signOut} language={language} look="plain" /></p>
      <section className="space-y-3 border-t border-(--line) pt-6">
        <p className="text-(--mute)">{words.settings.deleteEverythingHelp}</p>
        <DeleteEverythingButton language={language} words={words.settings} />
      </section>
    </main>
  );
}

/** A quiet outlined button, for links that matter but aren't the main action. */
const SECONDARY_BUTTON = "inline-block rounded-(--radius) border border-(--slate) px-4 py-2 text-(--slate) no-underline hover:bg-(--mist)";
