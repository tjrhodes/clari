/**
 * The scan screen: take photos (or pick a PDF), send them, and watch the
 * reading fill in. On a phone, "Take a photo" opens the rear camera.
 */
"use client";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { fill, type Language } from "@/lib/i18n/languages";
import { ReadingView } from "../reading/ReadingView";
import { useScan, type PickedPage } from "./use-scan";

type ScanScreenProps = { language: Language; words: Dictionary["scan"]; readingWords: Dictionary["reading"] };

/** Pick pages, read them, show the reading as it arrives. */
export function ScanScreen({ language, words, readingWords }: ScanScreenProps) {
  const scan = useScan(language, words.offline);
  return (
    <main className="wrap py-8 space-y-6 max-w-2xl!">
      <h1 className="text-4xl">{words.title}</h1>
      {!scan.isReading && <PagePicker words={words} onPicked={scan.addPages} />}
      <PageStrip pages={scan.pages} words={words} onRemove={scan.removePage} locked={scan.isReading} />
      <ReadButton words={words} isReading={scan.isReading} disabled={scan.pages.length === 0} onClick={scan.readTheLetter} />
      {scan.problem && <p className="text-(--ember)">{scan.problem}</p>}
      {scan.reading && <ReadingView reading={scan.reading} words={readingWords} language={language} />}
    </main>
  );
}

/** "Take a photo" (straight to the camera) and "Choose photos or a PDF" (gallery or files). */
function PagePicker({ words, onPicked }: { words: Dictionary["scan"]; onPicked: (picked: FileList | null) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <PickerButton label={words.takePhoto} accept="image/*" useCamera onPicked={onPicked} />
      <PickerButton label={words.chooseFiles} accept="image/*,application/pdf" onPicked={onPicked} />
    </div>
  );
}

type PickerButtonProps = { label: string; accept: string; useCamera?: boolean; onPicked: (picked: FileList | null) => void };

/** A big tappable button around a hidden file input, cleared after each pick so the same file can be picked again. */
function PickerButton({ label, accept, useCamera, onPicked }: PickerButtonProps) {
  return (
    <label className="block cursor-pointer rounded-(--radius) border-2 border-dashed border-(--slate) p-6 text-center hover:bg-(--mist)">
      {label}
      <input className="sr-only" type="file" accept={accept} capture={useCamera ? "environment" : undefined} multiple
        onChange={(event) => { onPicked(event.target.files); event.target.value = ""; }} />
    </label>
  );
}

type PageStripProps = { pages: PickedPage[]; words: Dictionary["scan"]; onRemove: (index: number) => void; locked: boolean };

/** The pages picked so far, in order, each removable until reading starts. */
function PageStrip({ pages, words, onRemove, locked }: PageStripProps) {
  if (pages.length === 0) return null;
  return (
    <ol className="flex gap-3 overflow-x-auto">
      {pages.map((page, index) => (
        <li key={index} className="shrink-0 w-24 space-y-1 text-center text-sm">
          <PagePreview page={page} label={fill(words.page, { number: index + 1 })} />
          {!locked && <button className="underline" onClick={() => onRemove(index)}>{fill(words.remove, { number: index + 1 })}</button>}
        </li>
      ))}
    </ol>
  );
}

/** A photo's thumbnail, or a plain "PDF" tile. */
function PagePreview({ page, label }: { page: PickedPage; label: string }) {
  if (!page.preview) return <div className="grid h-32 place-items-center rounded border border-(--line)">PDF</div>;
  // A local blob preview: next/image has nothing to optimise here.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={page.preview} alt={label} className="h-32 w-24 rounded border border-(--line) object-cover" />;
}

type ReadButtonProps = { words: Dictionary["scan"]; isReading: boolean; disabled: boolean; onClick: () => void };

/** Sends the pages; says "Reading…" while Claude reads. */
function ReadButton({ words, isReading, disabled, onClick }: ReadButtonProps) {
  return (
    <button onClick={onClick} disabled={disabled || isReading}
      className="rounded-(--radius) bg-(--rock) px-5 py-3 text-white hover:bg-(--slate) disabled:opacity-40">
      {isReading ? words.reading : words.read}
    </button>
  );
}
