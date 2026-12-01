/**
 * The two labels under a letter's title: how risky it is, and whether
 * anything needs doing now.
 */
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { LetterReading } from "@/lib/letter/letter-reading";
import type { DeepPartial } from "@/lib/util/deep-partial";

/** Lichen colours from the site, from calm to urgent. */
const RISK_COLOURS = { low: "bg-(--stone)", medium: "bg-(--amber)", high: "bg-(--ember) text-white" } as const;

/** Risk and "needs action" labels; each appears once Claude has given it. */
export function Badges({ reading, words }: { reading: DeepPartial<LetterReading>; words: Dictionary["reading"] }) {
  const badge = "inline-block rounded-full px-3 py-1 text-sm font-medium";
  return (
    <p className="flex flex-wrap gap-2">
      {reading.riskLevel && <span className={`${badge} ${RISK_COLOURS[reading.riskLevel]}`}>{words.risk[reading.riskLevel]}</span>}
      {reading.needsActionNow !== undefined && (
        <span className={`${badge} ${reading.needsActionNow ? "bg-(--rock) text-white" : "bg-(--mist)"}`}>
          {reading.needsActionNow ? words.actionNeeded : words.nothingToDo}
        </span>
      )}
    </p>
  );
}
