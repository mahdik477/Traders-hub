/** Inline note for a recommended signal-group listing. */
export default function SignalGroupBonusNote({ note }: { note: string }) {
  return (
    <p className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm leading-6 text-muted">
      {note}
    </p>
  );
}
