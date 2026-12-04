/**
 * The bar across the top of every page (and, on phones, the tab bar along
 * the bottom). Both stay on screen while pages change: they're outside
 * the page area, so the ghost never copies them.
 */
import Link from "next/link";
import { isAdmin } from "@/lib/admin/is-admin";
import { signedInUser } from "@/lib/auth/signed-in-user";
import { dictionary, pageLanguage, type Dictionary } from "@/lib/i18n/dictionary";
import { SCREEN_PART_MARK } from "@/lib/motion/page-area";
import { LanguageSwitch } from "./LanguageSwitch";
import { SignOutButton } from "./SignOutButton";
import { TabBar, type MainLink } from "./TabBar";

/** The wordmark, the main links (once signed in), the language switch and sign-out. */
export async function SiteHeader() {
  const [language, words, user] = await Promise.all([pageLanguage(), dictionary(), signedInUser()]);
  const links = mainLinks(words.nav);
  return (
    <header {...SCREEN_PART_MARK} className="bg-(--rock) text-white">
      <nav className="wrap flex items-center gap-6 py-3">
        <Link href={`/${language}`} className="font-cond text-2xl text-(--lichen)! no-underline">clari</Link>
        {user && <WideScreenLinks language={language} links={links} />}
        {isAdmin(user?.email) && <Link href={`/${language}/admin`} className="text-(--lichen)! no-underline">admin</Link>}
        <span className="flex-1" />
        <LanguageSwitch label={words.nav.switchLanguage} />
        {user && <span className="hidden md:inline"><SignOutButton label={words.nav.signOut} language={language} /></span>}
      </nav>
      {user && <TabBar language={language} links={links} />}
    </header>
  );
}

/** Scan, Letters, Deadlines, Settings: one list for the header and the tab bar. */
function mainLinks(words: Dictionary["nav"]): MainLink[] {
  return [
    { path: "", label: words.scan },
    { path: "/letters", label: words.letters },
    { path: "/deadlines", label: words.deadlines },
    { path: "/settings", label: words.settings },
  ];
}

/** The main links in the header, on screens wide enough for them. */
function WideScreenLinks({ language, links }: { language: string; links: MainLink[] }) {
  return (
    <span className="hidden gap-6 md:flex">
      {links.map(({ path, label }) => <Link key={path} href={`/${language}${path}`} className="text-white! no-underline hover:text-(--lichen)!">{label}</Link>)}
    </span>
  );
}

/** What shows in the bar's place for the moment before the real one is ready. */
export function SiteHeaderPlaceholder() {
  return <header {...SCREEN_PART_MARK} className="h-14 bg-(--rock)" />;
}
