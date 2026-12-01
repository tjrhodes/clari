/**
 * The interface words for the page's language. The language comes from
 * the /en or /it at the start of the address (a "root param"), so server
 * components can ask for the dictionary without passing the language down.
 */
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { en } from "./dictionaries/en";
import { it } from "./dictionaries/it";
import { isLanguage, type Language } from "./languages";

export type Dictionary = typeof en;

const DICTIONARIES: Record<Language, Dictionary> = { en, it };

/** The page's language; an address with any other language is "not found". */
export async function pageLanguage(): Promise<Language> {
  const fromAddress = await lang();
  if (!isLanguage(fromAddress)) notFound();
  return fromAddress;
}

/** The interface words for the page's language. */
export async function dictionary(): Promise<Dictionary> {
  return DICTIONARIES[await pageLanguage()];
}
