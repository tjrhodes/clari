/**
 * The phone's rear camera, live in a <video>, and taking a photo of just
 * the page inside the outline.
 */
"use client";
import { useEffect, useRef, useState } from "react";
import { boxInPicture, outlineIn, withMargin, type Box } from "@/lib/images/page-outline";

/** Ask for the rear camera, as sharp as it offers (small print needs pixels). */
const CAMERA_WANTED: MediaStreamConstraints = {
  video: { facingMode: { ideal: "environment" }, width: { ideal: 3840 }, height: { ideal: 2160 } },
  audio: false,
};

/** Starts the camera when the view opens and stops it when it closes. `failed` is true if it can't start. */
export function useCamera() {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let stream: MediaStream | null = null;
    navigator.mediaDevices.getUserMedia(CAMERA_WANTED)
      .then((started) => { stream = started; if (video.current) video.current.srcObject = started; })
      .catch(() => setFailed(true));
    return () => stream?.getTracks().forEach((track) => track.stop());
  }, []);
  return { video, failed };
}

/** True if this browser can show a live camera (needs HTTPS, or localhost). */
export function cameraAvailable(): boolean {
  return typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
}

/** Takes a photo of what's inside the outline, as a JPEG file. */
export async function photographPage(video: HTMLVideoElement, pageNumber: number): Promise<File> {
  const crop = pageAreaOf(video);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(crop.width);
  canvas.height = Math.round(crop.height);
  canvas.getContext("2d")!.drawImage(video, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);
  const jpeg = await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject()), "image/jpeg", 0.92));
  return new File([jpeg], `page-${pageNumber}.jpg`, { type: "image/jpeg" });
}

/** The outline's area in the camera picture's own pixels, with a small margin. */
function pageAreaOf(video: HTMLVideoElement): Box {
  const view = { width: video.clientWidth, height: video.clientHeight };
  const picture = { width: video.videoWidth, height: video.videoHeight };
  return withMargin(boxInPicture(outlineIn(view), view, picture), picture);
}
