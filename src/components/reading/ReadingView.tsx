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
  /** False when the page's title band already shows the sender, kind of letter and labels. */
  titled?: boolean;
  /** On a saved letter, "dealt with" and "delete": under the panel on a big screen, last on a phone. */
  panelExtra?: React.ReactNode;
};

/**
 * The whole reading, most important first. On a phone it's one column:
 * the summary, what to do (with dates and amounts), then the rest. On a
 * big screen the explanation keeps to two thirds of the width, for lines
 * that are comfortable to read, and what to do sits in a panel on the
 * right.
 */
export function ReadingView(props: ReadingViewProps) {
  const { reading, words, titled = true } = props;
  return (
    <article className="space-y-6">
      {titled && <ReadingTitle reading={reading} />}
      {titled && <Badges reading={reading} words={words} />}
      <div className="grid gap-6 md:grid-cols-[2fr_1fr] md:grid-rows-[auto_1fr] md:gap-x-10">
        {reading.summary && <p className="rounded-(--radius) border-l-4 border-(--lichen) bg-(--mist) p-4 text-lg">{reading.summary}</p>}
        <WhatToDoPanel {...props} />
        <TheRest reading={reading} words={words} />
        {props.panelExtra && <div className={`${PANEL_LOOK} md:col-start-2`}>{props.panelExtra}</div>}
      </div>
    </article>
  );
}

/** On a big screen: a light filled panel with a lichen top edge. On a phone, plain (it's one column anyway). */
const PANEL_LOOK = "md:rounded-lg md:border-t-4 md:border-(--lichen) md:bg-(--mist) md:p-5";

/**
 * What to do, the dates and the amounts: on a big screen, a panel on the
 * right. (Not sticky: with many dates it can be taller than the screen.)
 */
function WhatToDoPanel(props: ReadingViewProps) {
  const { reading, words } = props;
  return (
    <aside className={`space-y-6 md:col-start-2 md:row-span-2 md:row-start-1 md:self-start ${PANEL_LOOK}`}>
      <Section title={words.whatToDo} items={reading.actions} ordered />
      <KeyDates {...props} />
      <Amounts {...props} />
    </aside>
  );
}

/** What happens if it's ignored, the draft reply, what couldn't be read, and the reminder that this isn't advice. */
function TheRest({ reading, words }: Pick<ReadingViewProps, "reading" | "words">) {
  return (
    <div className="space-y-6 md:col-start-1">
      {reading.consequences && <Section title={words.ifIgnored} text={reading.consequences} />}
      {reading.draftReply && <DraftReply title={words.draftReply} text={reading.draftReply} />}
      <Section title={words.unreadable} items={reading.unreadable} />
      <p className="text-sm text-(--mute) border-t border-(--line) pt-4">{words.disclaimer}</p>
    </div>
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
