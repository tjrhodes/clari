/**
 * Settings: whether to keep letter photos, a link to the privacy page,
 * and deleting the account with everything in it.
 */
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { PageHead } from "@/components/PageHead";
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
    <main>
      <PageHead title={words.settings.title} />
      <div className="wrap grid gap-4 py-6 md:grid-cols-2 md:py-8">
        <Card title={words.settings.photosHeading}><KeepPhotosSwitch keepPhotos={keepPhotos} words={words.settings} /></Card>
        <Card title={words.settings.dataHeading}>
          <p className="flex flex-wrap gap-3">
            <Link href={`/${language}/privacy`} className="button-solid">{words.settings.privacy}</Link>
            <Link href={`/${language}/terms`} className="button-solid">{words.terms.title}</Link>
          </p>
        </Card>
        <Card title={words.settings.accountHeading} wide>
          <p className="md:hidden"><SignOutButton label={words.nav.signOut} language={language} look="plain" /></p>
          <p className="text-(--mute)">{words.settings.deleteEverythingHelp}</p>
          <DeleteEverythingButton language={language} words={words.settings} />
        </Card>
      </div>
    </main>
  );
}

/** An outlined card with a heading; `wide` spans both columns on a big screen. */
function Card({ title, wide, children }: { title: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <section className={`panel space-y-4 p-5 md:p-6 ${wide ? "md:col-span-2" : ""}`}>
      <h2 className="text-2xl">{title}</h2>
      {children}
    </section>
  );
}
