/**
 * Spike: photograph a letter (or pick a PDF), send it to Claude,
 * and see what comes back. No login, nothing saved.
 */
"use client";
import type { LetterReading, ReaderLanguage } from "@/lib/letter/letter-reading";
import { daysFromTodayTo } from "@/lib/letter/today";
import { useLetterReader, type AnalyseAnswer, type PickedPage } from "./use-letter-reader";

/** The whole spike page, top to bottom. */
export default function LetterSpikePage() {
  const letter = useLetterReader();
  const canRead = letter.pages.length > 0 && !letter.isReading;
  return (
    <main className="mx-auto max-w-xl p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Read a letter</h1>
      <LanguageChoice chosen={letter.language} onChoose={letter.chooseLanguage} />
      <PagePicker onPicked={letter.addPages} />
      <PageStrip pages={letter.pages} onRemove={letter.removePage} />
      <button className="rounded bg-foreground text-background px-4 py-2 disabled:opacity-40" disabled={!canRead} onClick={letter.readTheLetter}>
        {letter.isReading ? "Reading…" : "Read this letter"}
      </button>
      {letter.problem && <p className="text-red-600">{letter.problem}</p>}
      {letter.answer && <WhatClaudeRead answer={letter.answer} />}
    </main>
  );
}

/** English or Italian: the language the explanation comes back in. */
function LanguageChoice({ chosen, onChoose }: { chosen: ReaderLanguage; onChoose: (language: ReaderLanguage) => void }) {
  const button = (language: ReaderLanguage, label: string) => (
    <button className={chosen === language ? "font-semibold underline" : "opacity-60"} onClick={() => onChoose(language)}>{label}</button>
  );
  return <p className="space-x-4">{button("en", "English")}{button("it", "Italiano")}</p>;
}

/**
 * Two ways in. "Take a photo" opens the phone's rear camera straight away;
 * "Choose files" opens the gallery or file picker (photos or a PDF).
 * On a computer both open a file picker.
 */
function PagePicker({ onPicked }: { onPicked: (picked: FileList | null) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <PickerButton label="Take a photo" accept="image/*" useCamera onPicked={onPicked} />
      <PickerButton label="Choose files" accept="image/*,application/pdf" onPicked={onPicked} />
    </div>
  );
}

type PickerButtonProps = { label: string; accept: string; useCamera?: boolean; onPicked: (picked: FileList | null) => void };

/** A big tappable button wrapping a hidden file input. Cleared after each pick so the same file can be picked again. */
function PickerButton({ label, accept, useCamera, onPicked }: PickerButtonProps) {
  return (
    <label className="block rounded border-2 border-dashed p-6 text-center cursor-pointer">
      {label}
      <input className="sr-only" type="file" accept={accept} capture={useCamera ? "environment" : undefined} multiple
        onChange={(event) => { onPicked(event.target.files); event.target.value = ""; }} />
    </label>
  );
}

/** The pages picked so far, in order, each with a remove button. */
function PageStrip({ pages, onRemove }: { pages: PickedPage[]; onRemove: (index: number) => void }) {
  if (pages.length === 0) return null;
  return (
    <ol className="flex gap-3 overflow-x-auto">
      {pages.map((page, index) => <PageThumbnail key={index} page={page} number={index + 1} onRemove={() => onRemove(index)} />)}
    </ol>
  );
}

/** One page: a small preview (or "PDF"), its number, and a remove button. */
function PageThumbnail({ page, number, onRemove }: { page: PickedPage; number: number; onRemove: () => void }) {
  return (
    <li className="shrink-0 w-24 text-center text-sm space-y-1">
      {page.preview
        ? // A local blob preview: next/image has nothing to optimise here.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={page.preview} alt={`Page ${number}`} className="h-32 w-24 object-cover rounded border" />
        : <div className="h-32 grid place-items-center border rounded">PDF</div>}
      <button className="underline" onClick={onRemove}>Remove {number}</button>
    </li>
  );
}

/** Claude's reading: the summary up front, the full JSON and the cost underneath. */
function WhatClaudeRead({ answer }: { answer: AnalyseAnswer }) {
  const { reading, usage, costInDollars } = answer;
  return (
    <section className="space-y-3">
      {reading && <p><strong>{reading.sender}</strong> · {reading.letterType} · risk {reading.riskLevel}</p>}
      {reading && <p>{reading.summary}</p>}
      {reading && <KeyDates dates={reading.keyDates} />}
      <pre className="text-xs whitespace-pre-wrap bg-black/5 p-3 rounded">{JSON.stringify(reading, null, 2)}</pre>
      <p className="text-sm opacity-70">{usage.input_tokens} tokens in, {usage.output_tokens} out · about ${costInDollars.toFixed(4)}</p>
    </section>
  );
}

/** The letter's dates, each with how far away it is (worked out here, not by Claude). */
function KeyDates({ dates }: { dates: LetterReading["keyDates"] }) {
  if (dates.length === 0) return null;
  return (
    <ul className="space-y-1">
      {dates.map((keyDate, index) => (
        <li key={index}><strong>{keyDate.date}</strong> ({keyDate.kind}, {howFarAway(keyDate.date)}): {keyDate.label}</li>
      ))}
    </ul>
  );
}

/** "today", "in 30 days" or "passed 12 days ago". */
function howFarAway(date: string): string {
  const days = daysFromTodayTo(date);
  if (days === 0) return "today";
  return days > 0 ? `in ${days} days` : `passed ${-days} days ago`;
}
