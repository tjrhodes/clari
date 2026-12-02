/**
 * The scan screen: take photos (or pick a PDF), send them, and watch the
 * reading fill in. On a phone, "Take a photo" opens the rear camera.
 */
"use client";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { fill, type Language } from "@/lib/i18n/languages";
import { ReadingView } from "../reading/ReadingView";
import { CameraView } from "./CameraView";
import { cameraAvailable } from "./use-camera";
import { useScan, type PickedPage } from "./use-scan";

type ScanScreenProps = { language: Language; words: Dictionary["scan"]; cameraWords: Dictionary["camera"]; readingWords: Dictionary["reading"] };

/** Pick pages, read them, show the reading as it arrives. */
export function ScanScreen({ language, words, cameraWords, readingWords }: ScanScreenProps) {
  const scan = useScan(language, words.offline);
  return (
    <main className="wrap py-8 space-y-6 max-w-2xl!">
      <h1 className="text-4xl">{words.title}</h1>
      {!scan.isReading && <PagePicker words={words} cameraWords={cameraWords} onPicked={scan.addPages} />}
      <PageStrip pages={scan.pages} words={words} onRemove={scan.removePage} locked={scan.isReading} />
      <ReadButton words={words} isReading={scan.isReading} disabled={scan.pages.length === 0} onClick={scan.readTheLetter} />
      {scan.problem && <p className="text-(--ember)">{scan.problem}</p>}
      {scan.reading && <ReadingView reading={scan.reading} words={readingWords} language={language} />}
    </main>
  );
}

/** "Take a photo" (the outlined camera) and "Choose photos or a PDF" (gallery or files). */
function PagePicker({ words, cameraWords, onPicked }: { words: Dictionary["scan"]; cameraWords: Dictionary["camera"]; onPicked: (picked: FileList | File[] | null) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <TakePhotoButton label={words.takePhoto} cameraWords={cameraWords} onPicked={onPicked} />
      <PickerButton label={words.chooseFiles} accept="image/*,application/pdf" onPicked={onPicked} />
    </div>
  );
}

/**
 * Opens clari's camera with the page outline. Where a live camera isn't
 * possible (no HTTPS, permission refused), opens the phone's own camera instead.
 */
function TakePhotoButton({ label, cameraWords, onPicked }: { label: string; cameraWords: Dictionary["camera"]; onPicked: (picked: FileList | File[] | null) => void }) {
  const [cameraOpen, setCameraOpen] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const phoneCamera = useRef<HTMLInputElement>(null);
  const canUseCamera = useSyncExternalStore(neverChanges, cameraAvailable, () => false); // the server can't know: assume not
  const fallBack = useCallback(() => { setCameraOpen(false); setUseFallback(true); phoneCamera.current?.click(); }, []);
  if (useFallback || !canUseCamera) return <PickerButton label={label} accept="image/*" useCamera onPicked={onPicked} inputRef={phoneCamera} note={useFallback ? cameraWords.unavailable : undefined} />;
  return (
    <>
      <button onClick={() => setCameraOpen(true)} className={PICKER_LOOK}>{label}</button>
      {cameraOpen && <CameraView words={cameraWords} onPhoto={(photo) => onPicked([photo])} onClose={() => setCameraOpen(false)} onFailed={fallBack} />}
      <input ref={phoneCamera} className="sr-only" type="file" accept="image/*" capture="environment" onChange={(event) => onPicked(event.target.files)} />
    </>
  );
}

/** Whether a camera is available doesn't change while the page is open. */
const neverChanges = () => () => {};

/** The look shared by both picker buttons. */
const PICKER_LOOK = "block w-full cursor-pointer rounded-(--radius) border-2 border-dashed border-(--slate) p-6 text-center hover:bg-(--mist)";

type PickerButtonProps = {
  label: string; accept: string; useCamera?: boolean; note?: string;
  inputRef?: React.Ref<HTMLInputElement>; onPicked: (picked: FileList | File[] | null) => void;
};

/** A big tappable button around a hidden file input, cleared after each pick so the same file can be picked again. */
function PickerButton({ label, accept, useCamera, note, inputRef, onPicked }: PickerButtonProps) {
  return (
    <label className={PICKER_LOOK}>
      {label}
      {note && <span className="mt-1 block text-sm text-(--mute)">{note}</span>}
      <input ref={inputRef} className="sr-only" type="file" accept={accept} capture={useCamera ? "environment" : undefined} multiple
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
