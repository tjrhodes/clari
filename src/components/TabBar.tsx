/**
 * On phones, the main links sit in a bar along the bottom of the screen,
 * where a thumb can reach them. The page you're on is lit in lichen yellow.
 */
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type MainLink = { path: string; label: string };

/** The bottom bar, hidden on wider screens (the header has the links there). */
export function TabBar({ language, links }: { language: string; links: MainLink[] }) {
  const here = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 bg-(--rock) pb-[env(safe-area-inset-bottom)] md:hidden">
      {links.map(({ path, label }) => {
        const address = `/${language}${path}`;
        const isHere = path === "" ? here === address : here.startsWith(address);
        return <Link key={path} href={address} className={`py-3 text-center text-sm no-underline ${isHere ? "text-(--lichen)!" : "text-white!"}`}>{label}</Link>;
      })}
    </nav>
  );
}
