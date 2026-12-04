/** The small line at the bottom of every page: who made clari, privacy and terms. */
import Link from "next/link";
import { dictionary, pageLanguage } from "@/lib/i18n/dictionary";
import { SCREEN_PART_MARK } from "@/lib/motion/page-area";

export async function SiteFooter() {
  const [language, words] = await Promise.all([pageLanguage(), dictionary()]);
  return (
    <footer {...SCREEN_PART_MARK} className="wrap flex gap-6 py-6 text-sm text-(--mute)">
      <a href="https://tomrhodes.it">Tom Rhodes</a>
      <Link href={`/${language}/privacy`}>{words.privacy.footerLink}</Link>
      <Link href={`/${language}/terms`}>{words.terms.footerLink}</Link>
    </footer>
  );
}
