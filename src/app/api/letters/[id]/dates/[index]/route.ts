/**
 * GET /api/letters/<letter id>/dates/<date number>
 *
 * Downloads one of a letter's dates as an .ics file, which any calendar
 * app can add. Only the letter's owner can download it.
 */
import { signedInUser } from "@/lib/auth/signed-in-user";
import { icsFileFor } from "@/lib/calendar/ics";
import { letterOf } from "@/lib/letters/letters-store";

/** Finds the date and sends it as a calendar file. */
export async function GET(request: Request, { params }: RouteContext<"/api/letters/[id]/dates/[index]">) {
  const { id, index } = await params;
  const user = await signedInUser();
  const letter = user ? await letterOf(user.id, id) : null;
  const keyDate = letter?.reading.keyDates[Number(index)];
  if (!letter || !keyDate) return new Response("Not found", { status: 404 });
  const letterPage = new URL(`/${letter.language}/letters/${id}`, request.url).toString();
  const ics = icsFileFor({
    uid: `${id}-${index}@clari`, date: keyDate.date, url: letterPage,
    title: `${keyDate.label} (${letter.reading.sender})`, description: `${keyDate.sourceQuote}\n\n${letterPage}`,
  });
  return new Response(ics, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="clari-${keyDate.date}.ics"` } });
}
