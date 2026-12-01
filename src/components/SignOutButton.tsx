/** Signs out and goes back to the home page. */
"use client";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/auth-client";

export function SignOutButton({ label, language }: { label: string; language: string }) {
  const router = useRouter();
  const signOut = async () => {
    await authClient.signOut();
    router.push(`/${language}`);
    router.refresh(); // so the header forgets the user
  };
  return <button onClick={signOut} className="text-white hover:text-(--lichen)">{label}</button>;
}
