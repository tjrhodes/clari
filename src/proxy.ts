/**
 * Runs before every page request.
 *  - An address without /en or /it is sent to the reader's language:
 *    the one they last used (a cookie), else their browser's, else English.
 *  - An address with /en or /it remembers that language in the cookie.
 */
import { NextResponse, type NextRequest } from "next/server";
import { FALLBACK_LANGUAGE, LANGUAGE_COOKIE, isLanguage, languageInPath, type Language } from "./lib/i18n/languages";

/** Adds the language to the address, or remembers the one it has. */
export function proxy(request: NextRequest) {
  const firstPart = languageInPath(request.nextUrl.pathname);
  if (isLanguage(firstPart)) return rememberLanguage(firstPart, request);
  const address = request.nextUrl.clone();
  address.pathname = `/${preferredLanguage(request)}${request.nextUrl.pathname}`.replace(/\/$/, "");
  return NextResponse.redirect(address);
}

/** Lets the request through and stores its language for next time. */
function rememberLanguage(language: Language, request: NextRequest) {
  const response = NextResponse.next();
  if (request.cookies.get(LANGUAGE_COOKIE)?.value !== language) {
    response.cookies.set(LANGUAGE_COOKIE, language, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  return response;
}

/** The cookie's language, else the first of ours the browser asks for, else the fallback. */
function preferredLanguage(request: NextRequest): Language {
  const remembered = request.cookies.get(LANGUAGE_COOKIE)?.value;
  if (isLanguage(remembered)) return remembered;
  const browserAsksFor = (request.headers.get("accept-language") ?? "").split(",").map((tag) => tag.trim().slice(0, 2));
  return browserAsksFor.find(isLanguage) ?? FALLBACK_LANGUAGE;
}

/** Pages only: not the API, Next's own files, or files like /fonts/… and /favicon.ico. */
export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
