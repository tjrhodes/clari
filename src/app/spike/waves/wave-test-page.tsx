/**
 * One page of the transition spike. Both test pages are made from this,
 * so they differ only in what is passed in.
 */
import Link from "next/link";

type WaveTestPageProps = { title: string; colour: string; otherPage: string };

/** Dark text, readable on both test colours whatever the system's light/dark setting. */
const INK = "#171717";

/** A long, coloured page with links, so clicks, back/forward and scrolling can all be tried. */
export function WaveTestPage({ title, colour, otherPage }: WaveTestPageProps) {
  const paragraphs = Array.from({ length: 30 }, (_, i) => i + 1);
  return (
    <main className="min-h-screen p-8 space-y-6" style={{ background: colour, color: INK }}>
      <h1 className="text-4xl font-semibold">{title}</h1>
      <Link className="underline text-xl" href={otherPage}>Go to the other page</Link>
      {paragraphs.map((n) => <p key={n}>Paragraph {n} of {title}. Scroll down, change page, then come back.</p>)}
      <Link className="underline text-xl" href={otherPage}>Go to the other page (from the bottom)</Link>
      <p><Link className="underline" href="/">Home</Link></p>
    </main>
  );
}
