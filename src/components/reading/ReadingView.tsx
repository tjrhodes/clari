/**
 * Shows a reading: the same view for a reading that is still arriving
 * (every part may be missing so far) and one that has been saved.
 * Plain components with no state, so the server and the browser can both use them.
 */
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Language } from "@/lib/i18n/languages";
import type { LetterReading } from "@/lib/letter/letter-reading";
import type { DeepPartial } from "@/lib/util/deep-partial";
import { Amounts, KeyDates } from "./DatesAndAmounts";
import { Badges } from "./Badges";

export type ReadingViewProps = {
  reading: DeepPartial<LetterReading>;
  words: Dictionary["reading"];
  language: Language;
  /** Set once the letter is saved: dates then get "add to calendar" links. */
  letterId?: string;
  /** Numbers of the dates already added to Google Calendar. */
  inGoogleCalendar?: number[];
};

/** The whole reading, top to bottom, most important first. */
export function ReadingView(props: ReadingViewProps) {
  const { reading, words } = props;
  return (
    <article className="space-y-6">
      <ReadingTitle reading={reading} />
      <Badges reading={reading} words={words} />
      {reading.summary && <p className="rounded-(--radius) border-l-4 border-(--lichen) bg-(--mist) p-4 text-lg">{reading.summary}</p>}
      <Section title={words.whatToDo} items={reading.actions} ordered />
      <KeyDates {...props} />
      <Amounts {...props} />
      {reading.consequences && <Section title={words.ifIgnored} text={reading.consequences} />}
      {reading.draftReply && <DraftReply title={words.draftReply} text={reading.draftReply} />}
      <Section title={words.unreadable} items={reading.unreadable} />
      <p className="text-sm text-(--mute) border-t border-(--line) pt-4">{words.disclaimer}</p>
    </article>
  );
}

/** Who sent it and what kind of letter it is. */
function ReadingTitle({ reading }: { reading: DeepPartial<LetterReading> }) {
  return (
    <header>
      <h1 className="text-3xl">{reading.sender ?? "…"}</h1>
      {reading.letterType && <p className="text-(--mute)">{reading.letterType}</p>}
    </header>
  );
}

type SectionProps = { title: string; text?: string; items?: (string | undefined)[]; ordered?: boolean };

/** A titled block of text, or of list items. Nothing at all if it would be empty. */
export function Section({ title, text, items, ordered }: SectionProps) {
  const shown = (items ?? []).filter(Boolean);
  if (!text && shown.length === 0) return null;
  const List = ordered ? "ol" : "ul";
  return (
    <section className="space-y-2">
      <h2 className="text-xl">{title}</h2>
      {text && <p>{text}</p>}
      {shown.length > 0 && <List className={`${ordered ? "list-decimal" : "list-disc"} pl-6 space-y-1`}>{shown.map((item, i) => <li key={i}>{item}</li>)}</List>}
    </section>
  );
}

/** The draft reply, kept as written (line breaks and all). */
function DraftReply({ title, text }: { title: string; text: string }) {
  return (
    <section className="space-y-2">
      <h2 className="text-xl">{title}</h2>
      <pre className="whitespace-pre-wrap font-sans bg-(--mist) p-4 rounded-(--radius)">{text}</pre>
    </section>
  );
}
