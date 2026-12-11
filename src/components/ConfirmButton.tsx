/**
 * A button for something that can't be undone: the first press asks
 * "are you sure?" in the page itself, the second does it.
 */
"use client";
import { useState, useTransition } from "react";

type ConfirmButtonProps = {
  label: string; confirmLabel: string; cancelLabel: string; onConfirm: () => Promise<void>;
  /** Solid red where it's the page's main action (settings); outlined red beside other buttons. */
  solid?: boolean;
};

export function ConfirmButton({ label, confirmLabel, cancelLabel, onConfirm, solid }: ConfirmButtonProps) {
  const [asking, setAsking] = useState(false);
  const [working, startWorking] = useTransition();
  const danger = "rounded-(--radius) px-5 py-3 disabled:opacity-40";
  const firstLook = solid ? "bg-(--ember) text-white hover:bg-(--bark)" : "border border-(--ember) text-(--ember)";
  if (!asking) return <button onClick={() => setAsking(true)} className={`${danger} ${firstLook}`}>{label}</button>;
  return (
    <span className="flex gap-3">
      <button onClick={() => startWorking(onConfirm)} disabled={working} className={`${danger} bg-(--ember) text-white`}>{confirmLabel}</button>
      <button onClick={() => setAsking(false)} disabled={working} className={`${danger} border border-(--line)`}>{cancelLabel}</button>
    </span>
  );
}
