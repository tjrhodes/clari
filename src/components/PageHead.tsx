/**
 * The pale band under the header that every page starts with: the title,
 * an optional line about the page, and anything that belongs up there (a
 * way back, labels). Its column lines up with the header's, so the page
 * hangs off the same edges.
 */
import Link from "next/link";
import { BackIcon } from "./icons";

type PageHeadProps = {
  title: string; intro?: string; back?: React.ReactNode; children?: React.ReactNode;
  /** On the scan screen the panels need the room, so its intro shows on bigger screens only. */
  introOnPhones?: boolean;
};

export function PageHead({ title, intro, back, children, introOnPhones = true }: PageHeadProps) {
  return (
    <div className="border-b border-(--line) bg-(--mist)">
      <div className="wrap flex items-start gap-3 py-5 md:py-8">
        {back}
        <div className="min-w-0 space-y-2">
          <h1 className="text-3xl md:text-5xl">{title}</h1>
          {intro && <p className={`max-w-2xl text-lg text-(--mute) ${introOnPhones ? "" : "hidden md:block"}`}>{intro}</p>}
          {children}
        </div>
      </div>
    </div>
  );
}

/** The look of the round back arrow, shared by the link and the button. */
export const BACK_LOOK = "-ml-2 grid size-10 shrink-0 place-items-center rounded-full text-(--rock) hover:bg-(--stone)/50 md:mt-1.5";

/** A back arrow that goes to another page. */
export function BackLink({ href, label }: { href: string; label: string }) {
  return <Link href={href} aria-label={label} title={label} className={BACK_LOOK}><BackIcon className="size-7" /></Link>;
}
