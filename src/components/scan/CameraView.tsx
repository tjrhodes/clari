/**
 * A full-screen camera with an A4 outline to line the page up in. Take as
 * many pages as the letter has, then "Done". Each photo is cropped to the
 * outline before it's added.
 */
"use client";
import { useEffect, useState } from "react";
import { outlineIn, type Box } from "@/lib/images/page-outline";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { fill } from "@/lib/i18n/languages";
import { photographPage, useCamera } from "./use-camera";

type CameraViewProps = { words: Dictionary["camera"]; onPhoto: (photo: File) => void; onClose: () => void; onFailed: () => void };

export function CameraView({ words, onPhoto, onClose, onFailed }: CameraViewProps) {
  const { video, failed } = useCamera();
  const [taken, setTaken] = useState(0);
  useEffect(() => { if (failed) onFailed(); }, [failed, onFailed]);
  const shoot = async () => {
    if (!video.current) return;
    onPhoto(await photographPage(video.current, taken + 1));
    setTaken((count) => count + 1);
  };
  return (
    <div className="fixed inset-0 z-40 bg-black" role="dialog" aria-label={words.title}>
      <video ref={video} autoPlay playsInline muted className="absolute inset-0 size-full object-cover" />
      <Outline />
      <p className="absolute inset-x-0 top-4 text-center text-white">{taken === 0 ? words.tip : fill(words.taken, { count: taken })}</p>
      <CameraButtons words={words} taken={taken} onShoot={shoot} onClose={onClose} />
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
