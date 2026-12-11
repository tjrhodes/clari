/**
 * A full-screen camera with an A4 outline to line the page up in. Take as
 * many pages as the letter has, then "Done". Each photo is cropped to the
 * outline before it's added. A shot clicks and flashes white, and the
 * last page taken sits at the top with the number taken so far.
 */
"use client";
import { useEffect, useState } from "react";
import { outlineIn, type Box } from "@/lib/images/page-outline";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { fill } from "@/lib/i18n/languages";
import { playShutterSound } from "./shutter-sound";
import { photographPage, useCamera } from "./use-camera";

type CameraViewProps = { words: Dictionary["camera"]; onPhoto: (photo: File) => void; onClose: () => void; onFailed: () => void };

export function CameraView({ words, onPhoto, onClose, onFailed }: CameraViewProps) {
  const { video, failed } = useCamera();
  const shutter = useShutter(video, onPhoto);
  useEffect(() => { if (failed) onFailed(); }, [failed, onFailed]);
  return (
    <div className="fixed inset-0 z-40 bg-black" role="dialog" aria-label={words.title}>
      <video ref={video} autoPlay playsInline muted className="absolute inset-0 size-full object-cover" />
      <Outline />
      {shutter.flashes > 0 && <div key={shutter.flashes} className="camera-flash" />}
      <TopBar words={words} taken={shutter.taken} lastPage={shutter.lastPage} />
      <CameraButtons words={words} taken={shutter.taken} onShoot={shutter.shoot} onClose={onClose} />
    </div>
  );
}

/**
 * Taking a photo: the click and the flash at once, on the tap; then the
 * page is cropped, handed over, and shown at the top.
 */
function useShutter(video: React.RefObject<HTMLVideoElement | null>, onPhoto: (photo: File) => void) {
  const [flashes, setFlashes] = useState(0);
  const [taken, setTaken] = useState(0);
  const lastPage = useLastPagePreview();
  const shoot = async () => {
    if (!video.current) return;
    playShutterSound(); // before the await: sound needs the tap that's happening now
    setFlashes((count) => count + 1);
    const photo = await photographPage(video.current, taken + 1);
    onPhoto(photo);
    lastPage.show(photo);
    setTaken((count) => count + 1);
  };
  return { flashes, taken, lastPage: lastPage.url, shoot };
}

/** A preview address for the last photo taken; the one before is freed. */
function useLastPagePreview() {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return { url, show: (photo: File) => setUrl(URL.createObjectURL(photo)) };
}

type TopBarProps = { words: Dictionary["camera"]; taken: number; lastPage: string | null };

/** The last page taken with the count on it (once there is one), and the tip. */
function TopBar({ words, taken, lastPage }: TopBarProps) {
  return (
    <div className="absolute inset-x-0 top-0 flex items-center gap-4 bg-linear-to-b from-black/60 to-transparent px-4 pt-4 pb-8">
      {lastPage && <PagesTaken key={taken} preview={lastPage} count={taken} label={fill(words.pagesTaken, { count: taken })} />}
      <p className="flex-1 text-center text-white">{taken === 0 ? words.tip : fill(words.taken, { count: taken })}</p>
    </div>
  );
}

/** The last page as a small sheet, dropping into place, with how many pages there are so far. */
function PagesTaken({ preview, count, label }: { preview: string; count: number; label: string }) {
  return (
    <div className="camera-page-drop relative shrink-0" role="status" aria-label={label}>
      {/* A local blob preview: next/image has nothing to optimise here. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={preview} alt="" className="h-14 w-10 -rotate-3 rounded-sm border-2 border-white object-cover shadow-lg" />
      <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-(--lichen) text-sm font-semibold text-(--rock)">{count}</span>
    </div>
  );
}

/** The page outline, with everything outside it dimmed. Sized to the screen, like the crop. */
function Outline() {
  const [box, setBox] = useState<Box | null>(null);
  useEffect(() => {
    const measure = () => setBox(outlineIn({ width: window.innerWidth, height: window.innerHeight }));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  if (!box) return null;
  return (
    <div className="pointer-events-none absolute rounded-md border-2 border-(--lichen) shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
      style={{ left: box.x, top: box.y, width: box.width, height: box.height }} />
  );
}

type CameraButtonsProps = { words: Dictionary["camera"]; taken: number; onShoot: () => void; onClose: () => void };

/** Close on the left, the shutter in the middle, Done on the right. */
function CameraButtons({ words, taken, onShoot, onClose }: CameraButtonsProps) {
  return (
    <div className="absolute inset-x-0 bottom-6 flex items-center justify-around">
      <button onClick={onClose} className="w-20 text-white">{words.close}</button>
      <button onClick={onShoot} aria-label={words.shutter} className="size-18 rounded-full border-4 border-white bg-white/30 active:bg-white" />
      <button onClick={onClose} disabled={taken === 0} className="w-20 font-medium text-(--lichen) disabled:opacity-0">{words.done}</button>
    </div>
  );
}
