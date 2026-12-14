"use client";

import { useId, useState } from "react";
import { MEME_RED_FLAG_DETAILS, MEME_RED_FLAG_LABELS, type MemeRedFlag } from "@/lib/memecoin-community-types";

export default function MemeRedFlags({ flags }: { flags: MemeRedFlag[] }) {
  if (flags.length === 0) return null;
  return (
    <ul className="flex flex-col gap-2">
      {flags.map((flag) => (
        <li key={flag}>
          <FlagChip flag={flag} />
        </li>
      ))}
    </ul>
  );
}

function FlagChip({ flag }: { flag: MemeRedFlag }) {
  const [open, setOpen] = useState(false);
  const detailId = useId();
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailId}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-11 items-center rounded-full border border-warning/40 bg-warning/10 px-3 text-xs font-medium text-warning"
      >
        {MEME_RED_FLAG_LABELS[flag]}
      </button>
      {open ? (
        <p id={detailId} className="mt-1 max-w-prose text-xs leading-5 text-muted">
          {MEME_RED_FLAG_DETAILS[flag]}
        </p>
      ) : null}
    </div>
  );
}
