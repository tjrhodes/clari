/**
 * The bar across the top of every page. It stays on screen while pages
 * change (it is outside #page-area, so the ghost never copies it).
 */
import Link from "next/link";
import { isAdmin } from "@/lib/admin/is-admin";
import { signedInUser } from "@/lib/auth/signed-in-user";
import { dictionary, pageLanguage } from "@/lib/i18n/dictionary";
import { LanguageSwitch } from "./LanguageSwitch";
import { SignOutButton } from "./SignOutButton";

/** The wordmark, the main links (once signed in), the language switch and sign-out. */
export async function SiteHeader() {
  const [language, words, user] = await Promise.all([pageLanguage(), dictionary(), signedInUser()]);
  return (
    <header className="bg-(--rock) text-white">
      <nav className="wrap flex items-center gap-6 py-3">
        <Link href={`/${language}`} className="font-cond text-2xl text-(--lichen)! no-underline">clari</Link>
        {user && <MainLinks language={language} words={words.nav} />}
        {isAdmin(user?.email) && <Link href={`/${language}/admin`} className="text-(--lichen)! no-underline">admin</Link>}
        <span className="flex-1" />
        <LanguageSwitch label={words.nav.switchLanguage} />
        {user && <SignOutButton label={words.nav.signOut} language={language} />}
      </nav>
    </header>
  );
}

/** Scan, Letters, Deadlines, Settings. */
function MainLinks({ language, words }: { language: string; words: { scan: string; letters: string; deadlines: string; settings: string } }) {
  const link = (path: string, label: string) => <Link href={`/${language}${path}`} className="text-white! no-underline hover:text-(--lichen)!">{label}</Link>;
  return <>{link("", words.scan)}{link("/letters", words.letters)}{link("/deadlines", words.deadlines)}{link("/settings", words.settings)}</>;
}

/** What shows in the bar's place for the moment before the real one is ready. */
export function SiteHeaderPlaceholder() {
  return <header className="bg-(--rock) h-14" />;
}
