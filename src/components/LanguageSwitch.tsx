/**
 * Switches between English and Italian on the same page:
 * /en/letters becomes /it/letters and back.
 */
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isLanguage, otherLanguage } from "@/lib/i18n/languages";

/** A link to this same page in the other language. */
export function LanguageSwitch({ label }: { label: string }) {
  const [, current, ...rest] = usePathname().split("/");
  if (!isLanguage(current)) return null;
  const samePageOtherLanguage = ["", otherLanguage(current), ...rest].join("/");
  return <Link href={samePageOtherLanguage} className="text-white! no-underline hover:text-(--lichen)!">{label}</Link>;
}
