"use client";

import { useId, useState, type ReactNode } from "react";

/** Show or hide a filter panel. The toggle does not change filter values. */
export default function FilterPanel({
  activeCount,
  children,
}: {
  activeCount: number;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const label = open ? "Hide filters" : "Show filters";

  return (
    <div className="mt-3">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-foreground transition-colors hover:border-border-strong sm:w-auto sm:justify-start"
      >
        {label}
        {activeCount > 0 ? (
          <span className="inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-accent/20 px-1.5 text-xs font-semibold tabular-nums text-accent">
            {activeCount}
            <span className="sr-only">{activeCount === 1 ? " filter on" : " filters on"}</span>
          </span>
        ) : null}
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className={open ? "overflow-visible" : "overflow-hidden"}>
          <div id={panelId} inert={open ? undefined : true} className={open ? "pt-3" : undefined}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
