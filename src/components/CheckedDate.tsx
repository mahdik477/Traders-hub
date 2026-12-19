"use client";

import { useEffect, useState } from "react";
import { daysSince } from "@/lib/deals";

/** Older than this, a "last checked" date turns amber with a short warning. */
const STALE_DAYS = 30;

// A "data checked" date that warns when it is over a month old. The age is
// worked out in the browser: pages are built once, so a build-time "N days
// ago" would drift from the visitor's clock.
export default function CheckedDate({ iso, label }: { iso: string; label: string }) {
  const [age, setAge] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAge(daysSince(iso));
  }, [iso]);
  const stale = age != null && age > STALE_DAYS;
  return (
    <span className={stale ? "text-warning" : undefined}>
      {label}
      {stale && <span className="mt-1 block font-sans text-xs font-normal">Over a month ago. Prices may have changed.</span>}
    </span>
  );
}
