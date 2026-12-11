/**
 * The first step of scanning: two big panels, "Take a photo" and "Choose
 * photos or a PDF". On a phone they fill the screen and the camera leads
 * (dark panel); on a computer, choosing files leads, and files can be
 * dropped on it.
 */
"use client";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { fill } from "@/lib/i18n/languages";
import { Steps } from "../Steps";
import { CameraView } from "./CameraView";
import { CameraIcon, PageIcon } from "./scan-icons";
import { cameraAvailable } from "./use-camera";

export type OnPicked = (picked: FileList | File[] | null) => void;

/**
 * The camera stays open for page after page, so its photos are handed
 * over one by one (`onPhoto`) and the screen moves on only when it closes.
 */
export type CameraHandlers = { onOpen: () => void; onPhoto: (photo: File) => void; onClose: () => void };

type ChoosePagesProps = {
  words: Dictionary["scan"]; cameraWords: Dictionary["camera"]; steps: Dictionary["home"]["steps"];
  pageCount: number; onPicked: OnPicked; camera: CameraHandlers; onBackToPages: () => void;
};

/** The two panels, a way back to pages already picked, and (on a computer) the three steps. */
export function ChoosePages({ words, cameraWords, steps, pageCount, onPicked, camera, onBackToPages }: ChoosePagesProps) {
  return (
    <div className="wrap flex flex-1 flex-col gap-4 py-4 md:py-8">
      <div className="flex flex-1 flex-col gap-3 md:grid md:min-h-72 md:flex-none md:grid-cols-2 md:gap-4">
        <TakePhotoPanel words={words} cameraWords={cameraWords} onPicked={onPicked} camera={camera} />
        <ChooseFilesPanel words={words} onPicked={onPicked} />
      </div>
      {pageCount > 0 && <button onClick={onBackToPages} className={SECONDARY_BUTTON}>{fill(words.yourPages, { count: pageCount })} →</button>}
      <div className="hidden pt-6 md:block"><Steps steps={steps} /></div>
    </div>
  );
}

/** A plain outlined button, for the way back to the pages. */
const SECONDARY_BUTTON = "self-start rounded-(--radius) border border-(--slate) px-4 py-2 text-(--slate) hover:bg-(--mist)";

/** Which panel leads: dark navy on the screens where it's the likelier choice, pale on the others. */
const LEADS_ON_PHONES = "bg-(--rock) text-white md:bg-(--mist) md:text-(--ink) [&_svg]:text-(--lichen) md:[&_svg]:text-(--slate)";
const LEADS_ON_COMPUTERS = "bg-(--mist) text-(--ink) md:bg-(--rock) md:text-white [&_svg]:text-(--slate) md:[&_svg]:text-(--lichen) md:order-first";

/** The shape both panels share: big, rounded, the icon over a large label and a short hint. */
const PANEL = "flex flex-1 cursor-pointer flex-col justify-center gap-3 rounded-xl p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md md:p-8";

type PanelContentProps = { icon: React.ReactNode; label: string; hint: string };

/** What's written on a panel. */
function PanelContent({ icon, label, hint }: PanelContentProps) {
  return (
    <>
      {icon}
      <span className="text-2xl font-medium md:text-3xl">{label}</span>
      <span className="text-sm opacity-80 md:text-base">{hint}</span>
    </>
  );
}

/**
 * Opens clari's camera with the page outline. Where a live camera isn't
 * possible (no HTTPS, permission refused), opens the phone's own camera instead.
 */
function TakePhotoPanel({ words, cameraWords, onPicked, camera }: { words: Dictionary["scan"]; cameraWords: Dictionary["camera"]; onPicked: OnPicked; camera: CameraHandlers }) {
  const { cameraOpen, open, close, useFallback, fallBack, phoneCamera, canUseCamera } = useCameraPanel(camera);
  const content = <PanelContent icon={<CameraIcon className="size-12" />} label={words.takePhoto} hint={useFallback ? cameraWords.unavailable : words.takePhotoHint} />;
  if (useFallback || !canUseCamera) return <FilePanel look={LEADS_ON_PHONES} accept="image/*" useCamera inputRef={phoneCamera} onPicked={onPicked}>{content}</FilePanel>;
  return (
    <>
      <button onClick={open} className={`${PANEL} ${LEADS_ON_PHONES}`}>{content}</button>
      {cameraOpen && <CameraView words={cameraWords} onPhoto={camera.onPhoto} onClose={close} onFailed={fallBack} />}
      <input ref={phoneCamera} className="sr-only" type="file" accept="image/*" capture="environment" onChange={(event) => onPicked(event.target.files)} />
    </>
  );
}

/**
 * The camera panel's state: whether clari's camera is open, and whether
 * to fall back to the phone's own camera (opened through a file input).
 */
function useCameraPanel(camera: CameraHandlers) {
  const [cameraOpen, setCameraOpen] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const phoneCamera = useRef<HTMLInputElement>(null);
  const canUseCamera = useSyncExternalStore(neverChanges, cameraAvailable, () => false); // the server can't know: assume not
  const fallBack = useCallback(() => { setCameraOpen(false); setUseFallback(true); phoneCamera.current?.click(); }, []);
  const open = () => { camera.onOpen(); setCameraOpen(true); };
  const close = () => { setCameraOpen(false); camera.onClose(); };
  return { cameraOpen, open, close, useFallback, fallBack, phoneCamera, canUseCamera };
}

/** Whether a camera is available doesn't change while the page is open. */
const neverChanges = () => () => {};

/** "Choose photos or a PDF": a file picker that also takes files dropped on it. */
function ChooseFilesPanel({ words, onPicked }: { words: Dictionary["scan"]; onPicked: OnPicked }) {
  const [dragging, setDragging] = useState(false);
  const dropped = (event: React.DragEvent) => { event.preventDefault(); setDragging(false); onPicked(event.dataTransfer.files); };
  return (
    <FilePanel look={`${LEADS_ON_COMPUTERS} ${dragging ? "ring-4 ring-(--lichen)" : ""}`} accept="image/*,application/pdf" onPicked={onPicked}
      onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={dropped}>
      <PanelContent icon={<PageIcon className="size-12" />} label={dragging ? words.dropToAdd : words.chooseFiles} hint={words.chooseFilesHint} />
    </FilePanel>
  );
}

type FilePanelProps = Omit<React.LabelHTMLAttributes<HTMLLabelElement>, "onPicked"> & {
  look: string; accept: string; useCamera?: boolean; inputRef?: React.Ref<HTMLInputElement>; onPicked: OnPicked;
};

/** A panel around a hidden file input, cleared after each pick so the same file can be picked again. */
function FilePanel({ look, accept, useCamera, inputRef, onPicked, children, ...dropHandlers }: FilePanelProps) {
  return (
    <label className={`${PANEL} ${look}`} {...dropHandlers}>
      {children}
      <input ref={inputRef} className="sr-only" type="file" accept={accept} capture={useCamera ? "environment" : undefined} multiple
        onChange={(event) => { onPicked(event.target.files); event.target.value = ""; }} />
    </label>
  );
}
