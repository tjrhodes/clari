/**
 * Makes phone photos small enough to upload quickly, before they leave the browser.
 *
 * A 12-megapixel photo is several MB. Claude reads text perfectly well at
 * about 1,568 px on the long edge (Anthropic's recommended size), and
 * smaller images also mean fewer tokens to pay for.
 */

/** The longest side, in pixels, that a page photo is shrunk to. */
const LONGEST_SIDE = 1568;

/** JPEG quality: high enough for small print, low enough for mobile data. */
const JPEG_QUALITY = 0.8;

/** Shrinks a photo to LONGEST_SIDE as a JPEG. PDFs are passed through untouched. */
export async function shrinkPhotoForUpload(page: File): Promise<File> {
  if (page.type === "application/pdf") return page;
  const photo = await createImageBitmap(page); // also turns the photo upright
  const scale = Math.min(1, LONGEST_SIDE / Math.max(photo.width, photo.height));
  const canvas = drawScaled(photo, scale);
  const jpeg = await canvasAsJpeg(canvas);
  return new File([jpeg], page.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
}

/** Draws the photo onto a new canvas at the given scale. */
function drawScaled(photo: ImageBitmap, scale: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(photo.width * scale);
  canvas.height = Math.round(photo.height * scale);
  canvas.getContext("2d")!.drawImage(photo, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Saves the canvas as JPEG data. */
function canvasAsJpeg(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((jpeg) => (jpeg ? resolve(jpeg) : reject(new Error("Couldn't save the photo"))), "image/jpeg", JPEG_QUALITY),
  );
}
