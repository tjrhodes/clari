/**
 * The scan screen, in two steps: choose pages (camera or files), then
 * review them and read the letter, watching the reading fill in.
 * Back on the review goes to the choice, keeping the pages; removing the
 * last page goes back by itself.
 */
"use client";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Language } from "@/lib/i18n/languages";
import { ReadingView } from "../reading/ReadingView";
import { ChoosePages, type CameraHandlers, type OnPicked } from "./ChoosePages";
import { ReviewPages } from "./ReviewPages";
import { BackIcon } from "../icons";
import { BACK_LOOK, PageHead } from "../PageHead";
import { useScan } from "./use-scan";

type ScanScreenProps = { language: Language; words: Dictionary };

/** On a phone, the screen's height less the header and tab bar, so the panels can fill it. */
const FILLS_THE_PHONE_SCREEN = "min-h-[calc(100dvh-3.5rem-4rem)] md:min-h-0";

export function ScanScreen({ language, words }: ScanScreenProps) {
  const scan = useScan(language, words.scan.offline);
  const { reviewing, choose, review, pickedFiles, camera } = useScanSteps(scan);
  return (
    <main className={`flex flex-col ${FILLS_THE_PHONE_SCREEN}`}>
      <PageHead title={words.scan.title} intro={reviewing ? undefined : words.scan.intro} introOnPhones={false}
        back={reviewing && !scan.isReading && <BackButton label={words.scan.back} onClick={choose} />} />
      {reviewing
        ? <ReviewPages pages={scan.pages} words={words.scan} isReading={scan.isReading} onRemove={scan.removePage} onAddPage={choose} onRead={scan.readTheLetter} />
        : <ChoosePages words={words.scan} cameraWords={words.camera} steps={words.home.steps} pageCount={scan.pages.length} onPicked={pickedFiles} camera={camera} onBackToPages={review} />}
      {scan.problem && <p className="wrap text-(--ember)">{scan.problem}</p>}
      {scan.reading && <div className="wrap pb-10"><ReadingView reading={scan.reading} words={words.reading} language={language} /></div>}
    </main>
  );
}

/**
 * Which step is showing. Picked files go straight to the review; the
 * camera stays on the choice until it closes, so it can take page after
 * page. With no pages left, the choice shows whatever the step says.
 */
function useScanSteps(scan: ReturnType<typeof useScan>) {
  const [step, setStep] = useState<"choose" | "review">("choose");
  const choose = () => setStep("choose");
  const review = () => setStep("review");
  const pickedFiles: OnPicked = (picked) => { if (picked?.length) review(); scan.addPages(picked); };
  const camera: CameraHandlers = { onOpen: choose, onPhoto: (photo) => scan.addPages([photo]), onClose: review };
  return { reviewing: step === "review" && scan.pages.length > 0, choose, review, pickedFiles, camera };
}

/** The back arrow on the review: returns to the panels, keeping the pages. */
function BackButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button onClick={onClick} aria-label={label} title={label} className={BACK_LOOK}><BackIcon className="size-7" /></button>;
}
