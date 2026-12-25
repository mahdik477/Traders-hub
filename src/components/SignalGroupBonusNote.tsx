import { Gift } from "lucide-react";

const TOLA_MARK = '"Tola"';

/** High-contrast deposit-bonus callout for a recommended signal-group listing. */
export default function SignalGroupBonusNote({ note }: { note: string }) {
  return (
    <aside
      aria-label="Deposit bonus"
      className="rounded-lg border border-border-strong bg-surface-2 px-3 py-2.5"
    >
      <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
        <Gift className="size-3.5 shrink-0" aria-hidden="true" />
        Deposit bonus
      </p>
      <p className="mt-1.5 text-sm font-semibold leading-6 text-foreground">{highlightTola(note)}</p>
    </aside>
  );
}

function highlightTola(note: string) {
  const index = note.indexOf(TOLA_MARK);
  if (index < 0) return note;
  return (
    <>
      {note.slice(0, index)}
      <strong className="mx-0.5 inline-flex items-center rounded-md bg-[var(--color-gold-fill)] px-1.5 py-0.5 align-baseline text-[0.8125rem] font-extrabold text-[var(--color-gold-ink)]">
        {TOLA_MARK}
      </strong>
      {note.slice(index + TOLA_MARK.length)}
    </>
  );
}
