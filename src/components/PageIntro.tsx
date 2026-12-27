import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeftIcon } from "@/components/icons";

// The top of every page that is not a section page (those use
// blocks/SectionTop): an optional back link, one big plain title under a gold
// rule, and a short line of facts when the page needs one. Server component.
export default function PageIntro({
  title,
  lede,
  back,
}: {
  title: ReactNode;
  lede?: ReactNode;
  /** Back link, e.g. { href: "/funded-accounts", label: "All firms" }. */
  back?: { href: string; label: string };
}) {
  return (
    <header>
      {back && (
        <Link href={back.href} className="back-link mb-2">
          <ChevronLeftIcon className="size-4" />
          {back.label}
        </Link>
      )}
      <div className="border-t-[3px] border-[var(--color-gold)] pt-5 sm:pt-6">
        <h1 className="big-title">{title}</h1>
        {lede && <div className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{lede}</div>}
      </div>
    </header>
  );
}
