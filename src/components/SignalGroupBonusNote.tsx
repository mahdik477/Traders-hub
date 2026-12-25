"use client";

import { useId, useState, type ReactNode } from "react";
import { Star } from "lucide-react";

/**
 * A group's name with a star beside it. Tapping the star opens the deposit
 * bonus note. Used on the card, in the drawer and on the group's own page.
 */
export default function SignalGroupBonusNote({ note, children }: { note: string | null; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  if (!note) return children;
  return (
    <div>
      <div className="flex items-start gap-1">
        <div className="min-w-0">{children}</div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={(event) => {
            // The card behind this button opens the group when clicked.
            event.stopPropagation();
            setOpen((value) => !value);
          }}
          className="relative z-10 -my-2 inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 px-2 text-xs font-medium text-accent hover:text-foreground"
        >
          <Star className="size-4.5 fill-current" aria-hidden="true" />
          Bonus
        </button>
      </div>
      <div
        id={id}
        hidden={!open}
        onClick={(event) => event.stopPropagation()}
        className="relative z-10 mt-2 border-l-2 border-accent pl-3 text-sm font-normal leading-6 tracking-normal">
        <p className="text-foreground">{note}</p>
        <p className="mt-1 text-xs leading-5 text-muted">
          We haven&apos;t checked the bonus terms. Ask for them, and check which broker it is and who licenses it, before you deposit. Trading is risky and you can lose
          money.
        </p>
      </div>
    </div>
  );
}
