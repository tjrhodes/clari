/** Signs out and goes back to the home page. */
"use client";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/auth-client";

/** "header" is white on the dark bar; "plain" sits on a light page. */
export function SignOutButton({ label, language, look = "header" }: { label: string; language: string; look?: "header" | "plain" }) {
  const router = useRouter();
  const signOut = async () => {
    await authClient.signOut();
    router.push(`/${language}`);
    router.refresh(); // so the header forgets the user
  };
  const colours = look === "header" ? "text-white hover:text-(--lichen)" : "text-(--slate) underline hover:text-(--rust)";
  return <button onClick={signOut} className={colours}>{label}</button>;
}
