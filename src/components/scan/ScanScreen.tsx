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
import { BackIcon } from "./scan-icons";
import { useScan } from "./use-scan";

type ScanScreenProps = { language: Language; words: Dictionary };

/** On a phone, the screen's height less the header and tab bar, so the panels can fill it. */
const FILLS_THE_PHONE_SCREEN = "min-h-[calc(100dvh-3.5rem-4rem)] md:min-h-0";

export function ScanScreen({ language, words }: ScanScreenProps) {
  const scan = useScan(language, words.scan.offline);
  const { reviewing, choose, review, pickedFiles, camera } = useScanSteps(scan);
  return (
    <main className={`flex flex-col ${FILLS_THE_PHONE_SCREEN}`}>
      <PageHead words={words.scan} onBack={reviewing && !scan.isReading ? choose : undefined} />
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

/**
 * A pale band under the header with the title, lined up with the header's
 * edges. While choosing it says what clari does; while reviewing it has
 * the way back.
 */
function PageHead({ words, onBack }: { words: Dictionary["scan"]; onBack?: () => void }) {
  return (
    <div className="border-b border-(--line) bg-(--mist)">
      <div className="wrap flex items-center gap-3 py-5 md:py-8">
        {onBack && (
          <button onClick={onBack} aria-label={words.back} title={words.back}
            className="-ml-2 grid size-10 shrink-0 place-items-center rounded-full text-(--rock) hover:bg-(--stone)/50">
            <BackIcon className="size-7" />
          </button>
        )}
        <div className="space-y-2">
          <h1 className="text-3xl md:text-5xl">{words.title}</h1>
          {!onBack && <p className="hidden max-w-2xl text-lg text-(--mute) md:block">{words.intro}</p>}
        </div>
      </div>
    </div>
  );
}
