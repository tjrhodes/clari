/**
 * Starts Google sign-in, coming back to the home page in the same language.
 * If sign-in can't start, says why instead of silently doing nothing.
 */
"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth/auth-client";

export function SignInButton({ label, language }: { label: string; language: string }) {
  const [problem, setProblem] = useState<string | null>(null);
  const signIn = async () => {
    setProblem(null);
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: `/${language}` });
    if (error) setProblem(`${error.status ?? ""} ${error.message ?? error.statusText ?? "Sign-in couldn't start"}`.trim());
  };
  return (
    <div className="space-y-2">
      <button onClick={signIn} className="rounded-(--radius) bg-(--lichen) px-6 py-3 font-medium text-(--rock) hover:bg-(--sun)">{label}</button>
      {problem && <p className="text-(--ember)">{problem}</p>}
    </div>
  );
}
