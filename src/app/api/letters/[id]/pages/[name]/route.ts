/**
 * GET /api/letters/<letter id>/pages/<file name>
 *
 * One kept page of a letter (a photo or the PDF). Only its owner can see it,
 * and it is never cached by anything between the server and the reader.
 */
import { signedInUser } from "@/lib/auth/signed-in-user";
import { letterOf } from "@/lib/letters/letters-store";
import { keptPhoto } from "@/lib/letters/photo-store";

/** Sends the page if it belongs to the signed-in reader. */
export async function GET(_request: Request, { params }: RouteContext<"/api/letters/[id]/pages/[name]">) {
  const { id, name } = await params;
  const user = await signedInUser();
  const letter = user ? await letterOf(user.id, id) : null;
  const page = letter?.pageFiles?.includes(name) ? await keptPhoto(letter.userId, id, name) : null;
  if (!page) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(page.bytes), { headers: { "Content-Type": page.type, "Cache-Control": "private, no-store" } });
}
