/** The switch for keeping photos, and the "delete everything" button. */
"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ConfirmButton } from "@/components/ConfirmButton";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { deleteMyAccount, setKeepPhotos } from "./actions";

/** A checkbox that saves as soon as it's changed. */
export function KeepPhotosSwitch({ keepPhotos, words }: { keepPhotos: boolean; words: Dictionary["settings"] }) {
  const router = useRouter();
  const [saving, startSaving] = useTransition();
  const change = (keep: boolean) => startSaving(async () => { await setKeepPhotos(keep); router.refresh(); });
  return (
    <label className="flex items-start gap-3">
      <input type="checkbox" className="mt-1.5 size-5 accent-(--rock)" checked={keepPhotos} disabled={saving} onChange={(event) => change(event.target.checked)} />
      <span><strong>{words.keepPhotos}</strong><br /><span className="text-(--mute)">{words.keepPhotosHelp}</span></span>
    </label>
  );
}

/** Asks once more, then deletes the account and everything in it. */
export function DeleteEverythingButton({ language, words }: { language: string; words: Dictionary["settings"] }) {
  return <ConfirmButton label={words.deleteEverything} confirmLabel={words.reallyDelete} cancelLabel={words.cancel} onConfirm={() => deleteMyAccount(language)} solid />;
}
