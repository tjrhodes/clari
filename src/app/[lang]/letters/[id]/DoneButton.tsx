/** Marks the letter as dealt with (its dates leave the deadlines list), or back again. */
"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ConfirmButton } from "@/components/ConfirmButton";
import { deleteThisLetter, setLetterDone } from "./actions";

type DoneButtonProps = { letterId: string; done: boolean; labels: { markDone: string; markNotDone: string } };

export function DoneButton({ letterId, done, labels }: DoneButtonProps) {
  const router = useRouter();
  const [saving, startSaving] = useTransition();
  const toggle = () => startSaving(async () => {
    await setLetterDone(letterId, !done);
    router.refresh(); // show the new state
  });
  return (
    <button onClick={toggle} disabled={saving} className="rounded-(--radius) border border-(--rock) px-4 py-2 hover:bg-(--mist) disabled:opacity-40">
      {done ? labels.markNotDone : labels.markDone}
    </button>
  );
}

type DeleteLetterButtonProps = { letterId: string; language: string; labels: { deleteLetter: string; reallyDeleteLetter: string; cancel: string } };

/** Deletes this letter after asking once more. */
export function DeleteLetterButton({ letterId, language, labels }: DeleteLetterButtonProps) {
  return <ConfirmButton label={labels.deleteLetter} confirmLabel={labels.reallyDeleteLetter} cancelLabel={labels.cancel} onConfirm={() => deleteThisLetter(letterId, language)} />;
}
