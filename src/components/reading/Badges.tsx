/**
 * The two labels under a letter's title: how much of a priority it is, and whether
 * anything needs doing now.
 */
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { LetterReading } from "@/lib/letter/letter-reading";
import type { DeepPartial } from "@/lib/util/deep-partial";

/** Lichen colours from the site, from calm to urgent. */
const PRIORITY_COLOURS = { low: "bg-(--stone)", medium: "bg-(--amber)", high: "bg-(--ember) text-white" } as const;

/** Priority and "needs action" labels; each appears once Claude has given it. */
export function Badges({ reading, words }: { reading: DeepPartial<LetterReading>; words: Dictionary["reading"] }) {
  const badge = "inline-block rounded-full px-3 py-1 text-sm font-medium";
  return (
    <div className="flex flex-wrap gap-2">
      {reading.priority && <span className={`${badge} ${PRIORITY_COLOURS[reading.priority]}`}>{words.priority[reading.priority]}</span>}
      {reading.needsActionNow !== undefined && (
        <span className={`${badge} ${reading.needsActionNow ? "bg-(--rock) text-white" : "border border-(--slate)/40"}`}>
          {reading.needsActionNow ? words.actionNeeded : words.nothingToDo}
        </span>
      )}
    </div>
  );
}
