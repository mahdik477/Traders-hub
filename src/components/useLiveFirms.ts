"use client";

import { useEffect, useMemo, useState } from "react";
import { withoutEndedPromos } from "@/lib/ended-promos";
import type { FirmView } from "@/lib/propfirm-types";

/** The firms with ended offers removed by the visitor's own clock. The first
 *  render matches the built page; the clock takes over after that. */
export function useLiveFirms(firms: FirmView[]): FirmView[] {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
  }, []);
  return useMemo(() => (now ? firms.map((f) => withoutEndedPromos(f, now)) : firms), [firms, now]);
}
