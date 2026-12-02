/**
 * A button for something that can't be undone: the first press asks
 * "are you sure?" in the page itself, the second does it.
 */
"use client";
import { useState, useTransition } from "react";

type ConfirmButtonProps = { label: string; confirmLabel: string; cancelLabel: string; onConfirm: () => Promise<void> };

export function ConfirmButton({ label, confirmLabel, cancelLabel, onConfirm }: ConfirmButtonProps) {
  const [asking, setAsking] = useState(false);
  const [working, startWorking] = useTransition();
  const danger = "rounded-(--radius) px-4 py-2 disabled:opacity-40";
  if (!asking) return <button onClick={() => setAsking(true)} className={`${danger} border border-(--ember) text-(--ember)`}>{label}</button>;
  return (
    <span className="flex gap-3">
      <button onClick={() => startWorking(onConfirm)} disabled={working} className={`${danger} bg-(--ember) text-white`}>{confirmLabel}</button>
      <button onClick={() => setAsking(false)} disabled={working} className={`${danger} border border-(--line)`}>{cancelLabel}</button>
    </span>
  );
}
