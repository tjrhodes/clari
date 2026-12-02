/**
 * The frame around every page. The language comes first in every address
 * (/en/…, /it/…), so it is known here and set on <html lang>.
 *
 * The header stays put while pages change; the page itself goes in
 * the page area, which is what the ghost copies for the wave transition.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageTransition } from "@/components/PageTransition";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader, SiteHeaderPlaceholder } from "@/components/SiteHeader";
import { LANGUAGES, isLanguage } from "@/lib/i18n/languages";
import { PAGE_AREA_MARK } from "@/lib/motion/page-area";
import "../globals.css";

export const metadata: Metadata = {
  title: "clari",
  description: "Understand letters from Italian public offices · Capire le lettere degli uffici pubblici",
};

/** Builds both languages ahead of time. */
export function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}

/** The page frame, in the address's language. */
export default async function LanguageLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return (
    <html lang={lang} className="h-full">
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<SiteHeaderPlaceholder />}><SiteHeader /></Suspense>
        <div {...PAGE_AREA_MARK} className="flex-1 pb-16 md:pb-0">{children}</div>
        <Suspense fallback={null}><SiteFooter /></Suspense>
        <Suspense fallback={null}><PageTransition /></Suspense>
      </body>
    </html>
  );
}
