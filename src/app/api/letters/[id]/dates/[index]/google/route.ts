/**
 * POST /api/letters/<letter id>/dates/<date number>/google
 *
 * Adds one of a letter's dates to the reader's Google Calendar (or updates
 * it if it's there already). Answers 403 with { needsPermission: true } if
 * the reader hasn't yet allowed clari to add calendar events.
 */
import { signedInUser } from "@/lib/auth/signed-in-user";
import { calendarEventFor } from "@/lib/calendar/calendar-event";
import { calendarTokenFor, saveToGoogleCalendar } from "@/lib/calendar/google-calendar";
import { letterOf, noteGoogleEvent } from "@/lib/letters/letters-store";

export async function POST(request: Request, { params }: RouteContext<"/api/letters/[id]/dates/[index]/google">) {
  const { id, index } = await params;
  const user = await signedInUser();
  if (!user) return Response.json({ error: "Please sign in first." }, { status: 401 });
  const letter = await letterOf(user.id, id);
  const event = letter && calendarEventFor(letter, Number(index), request.url);
  if (!letter || !event) return Response.json({ error: "Not found" }, { status: 404 });
  const token = await calendarTokenFor(user.id);
  if (!token) return Response.json({ needsPermission: true }, { status: 403 });
  try {
    const eventId = await saveToGoogleCalendar(token, event, letter.googleEventIds?.[index]);
    await noteGoogleEvent(user.id, id, Number(index), eventId);
    return Response.json({ eventId });
  } catch (error) {
    console.error("Adding to Google Calendar failed:", error);
    return Response.json({ error: "Google Calendar didn't accept the date. Please try again." }, { status: 502 });
  }
}
