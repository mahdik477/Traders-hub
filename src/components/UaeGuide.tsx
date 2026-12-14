"use client";

import { setDone, useIsDone } from "@/lib/progress-store";
import { UAE_GUIDE } from "@/lib/uae-crypto-guide";

export default function UaeGuide() {
  return (
    <ol className="mt-8 max-w-2xl space-y-4">
      {UAE_GUIDE.map((step, index) => (
        <li key={step.id} className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-base font-semibold text-foreground">
              {index + 1}. {step.title}
            </h2>
            <DoneBox id={step.id} title={step.title} />
          </div>
          <p className="mt-2 text-sm leading-6 text-muted">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}

function DoneBox({ id, title }: { id: string; title: string }) {
  const done = useIsDone("guide", id);
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => setDone("guide", id, !done)}
      className={`inline-flex min-h-11 shrink-0 items-center rounded-lg border px-3 text-sm ${done ? "border-accent text-foreground" : "border-border text-muted"}`}
    >
      {done ? "Marked" : "Mark read"}
      <span className="sr-only"> {title}</span>
    </button>
  );
}
