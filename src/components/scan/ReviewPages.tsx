/**
 * The second step of scanning: the pages picked, big enough to check
 * they're sharp, each with a cross to remove it, then "Read this letter".
 * On a phone the pages scroll sideways, one at a time.
 */
"use client";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { fill } from "@/lib/i18n/languages";
import { CrossIcon, PageIcon, PlusIcon } from "./scan-icons";
import type { PickedPage } from "./use-scan";

type ReviewPagesProps = {
  pages: PickedPage[]; words: Dictionary["scan"]; isReading: boolean;
  onRemove: (index: number) => void; onAddPage: () => void; onRead: () => void;
};

/** The pages, then the button and what to expect. Nothing can be changed once reading starts. */
export function ReviewPages({ pages, words, isReading, onRemove, onAddPage, onRead }: ReviewPagesProps) {
  return (
    <div className="wrap space-y-6 py-6 md:py-8">
      <ol className="-mx-(--gutter) flex snap-x snap-mandatory gap-4 overflow-x-auto px-(--gutter) [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {pages.map((page, index) => (
          <PageCard key={page.id} page={page} label={fill(words.page, { number: index + 1 })}
            removeLabel={fill(words.remove, { number: index + 1 })} onRemove={isReading ? undefined : () => onRemove(index)} />
        ))}
        {!isReading && <AddPageTile label={words.addPage} onClick={onAddPage} />}
      </ol>
      <ReadButton words={words} isReading={isReading} onClick={onRead} />
    </div>
  );
}

/**
 * The size of a page on screen, A4-shaped. On a phone: as big as fits,
 * both across (70% of the width) and down. The page's height is what's
 * left of the screen after the header, title band, label, Read button,
 * its note and the tab bar (about 24rem together), so the button stays
 * above the fold. Width is height × 0.707 (A4's sides are 1 : 1.414).
 */
const PAGE_SIZE = "w-[clamp(7rem,min(70vw,calc((100dvh-24rem)*0.707)),18rem)] shrink-0 snap-center md:w-52";
const A4 = "aspect-[1/1.414] rounded-lg";

type PageCardProps = { page: PickedPage; label: string; removeLabel: string; onRemove?: () => void };

/** One page: its picture (or a PDF sheet), its number, and a cross to remove it. */
function PageCard({ page, label, removeLabel, onRemove }: PageCardProps) {
  return (
    <li className={`${PAGE_SIZE} relative space-y-2`}>
      <PagePicture page={page} label={label} />
      <p className="font-cond text-sm text-(--mute)">{label}</p>
      {onRemove && (
        <button onClick={onRemove} aria-label={removeLabel} title={removeLabel}
          className="absolute top-2 right-2 grid size-9 place-items-center rounded-full bg-(--rock)/85 text-white shadow hover:bg-(--rock)">
          <CrossIcon className="size-5" />
        </button>
      )}
    </li>
  );
}

/** A photo, or a plain sheet saying PDF. */
function PagePicture({ page, label }: { page: PickedPage; label: string }) {
  if (!page.preview) {
    return <div className={`${A4} grid place-items-center border border-(--line) bg-(--mist) text-(--slate)`}><PageIcon className="size-16" /><span className="sr-only">{label}</span></div>;
  }
  // A local blob preview: next/image has nothing to optimise here.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={page.preview} alt={label} className={`${A4} w-full border border-(--line) object-cover shadow-md`} />;
}

/** A dashed page-shaped tile that goes back to the panels to add another page. */
function AddPageTile({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <li className={PAGE_SIZE}>
      <button onClick={onClick} className={`${A4} flex w-full flex-col items-center justify-center gap-2 border-2 border-dashed border-(--slate)/50 text-(--slate) hover:bg-(--mist)`}>
        <PlusIcon className="size-10" />
        <span>{label}</span>
      </button>
    </li>
  );
}

/** Sends the pages; says "Reading…" while Claude reads. */
function ReadButton({ words, isReading, onClick }: { words: Dictionary["scan"]; isReading: boolean; onClick: () => void }) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-6">
      <button onClick={onClick} disabled={isReading}
        className="rounded-(--radius) bg-(--rock) px-8 py-4 text-lg text-white shadow-md hover:bg-(--slate) disabled:opacity-60">
        {isReading ? words.reading : words.read}
      </button>
      <p className="text-sm text-(--mute)">{words.readHint}</p>
    </div>
  );
}
