/**
 * The frame around every page of clari.
 *
 * Everything in here stays on screen while pages change underneath it.
 * <PageTransition /> watches for those changes and plays the wave.
 * Fonts come later, from the tomrhodes.it design tokens.
 */
import type { Metadata } from "next";
import { PageTransition } from "@/components/PageTransition";
import "./globals.css";

export const metadata: Metadata = {
  title: "clari",
  description: "Understand letters from Italian public offices",
};

/** Wraps every page; the page itself goes inside #page-area. */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <div id="page-area" className="flex-1">{children}</div>
        <PageTransition />
      </body>
    </html>
  );
}
