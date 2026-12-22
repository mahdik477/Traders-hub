"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CopyButton from "@/components/CopyButton";
import FirmBadge from "@/components/FirmBadge";
import { ChevronRightIcon, TagIcon } from "@/components/icons";
import { daysSince, type Deal } from "@/lib/deals";

/** Deals not re-checked for longer than this are left out of the strip (the
 *  full /deals page still lists them, with a "may have ended" warning). */
const FRESH_DAYS = 30;

// A short, eye-catching row of current deals with copy-able codes, for the
// homepage and the Funded Accounts page. The full list (with example prices
// and the date each deal was checked) is on /deals. Codes come first, then
// alphabetical, so the row never reads as a ranking by size of discount.
// Only recently checked deals are shown, and at most one card per firm.
export default function DealsStrip({
  deals: allDeals,
  builtAt,
  limit = 4,
  id = "deals-strip",
  className = "",
  variant = "cards",
}: {
  deals: Deal[];
  /** When the page was built (ISO). Used for the first render so the server
   *  and browser agree; the visitor's own clock takes over after that. */
  builtAt: string;
  limit?: number;
  id?: string;
  className?: string;
  /** "cards": the code cards everywhere. "line": one short row that links to
   *  /deals (keeps listings near the top). "cards-desktop": cards on wider
   *  screens, the short row on phones. */
  variant?: "cards" | "line" | "cards-desktop";
}) {
  const [now, setNow] = useState(() => new Date(builtAt));
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
  }, []);
  const deals = allDeals.filter((d) => {
    const age = daysSince(d.lastVerified, now);
    return age != null && age <= FRESH_DAYS;
  });
  if (deals.length === 0) return null;
  const firms = new Set(deals.map((d) => d.firmId)).size;
  const seen = new Set<string>();
  const shown = deals
    .filter((d) => (seen.has(d.firmId) ? false : (seen.add(d.firmId), true)))
    .slice(0, limit);
  const summary = `${deals.length} discount${deals.length === 1 ? "" : "s"} across ${firms} prop firm${firms === 1 ? "" : "s"}, checked in the last ${FRESH_DAYS} days.`;
  const line = (
    <Link
      href="/deals"
      className="lift-card flex min-h-12 items-center gap-3 rounded-xl border border-accent/40 bg-accent/10 px-4 py-2.5 text-sm"
    >
      <TagIcon className="size-4 shrink-0 text-accent" />
      <span className="min-w-0 flex-1">
        <span id={`${id}-heading`} className="font-semibold text-foreground">
          Deals &amp; promo codes
        </span>
        <span className="block text-xs text-muted">{summary}</span>
      </span>
      <span className="shrink-0 font-semibold text-accent">See all</span>
      <ChevronRightIcon className="size-4 shrink-0 text-accent" />
    </Link>
  );
  if (variant === "line") {
    return (
      <section aria-labelledby={`${id}-heading`} data-tour="deals" className={className}>
        {line}
      </section>
    );
  }
  return (
    <section aria-labelledby={`${id}-heading`} data-tour="deals" className={className}>
      {variant === "cards-desktop" && <div className="sm:hidden">{line}</div>}
      <div className={`rounded-2xl border border-accent/40 bg-accent/10 p-5 sm:p-6 ${variant === "cards-desktop" ? "max-sm:hidden" : ""}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gold-fill text-gold-ink">
              <TagIcon className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 id={variant === "cards-desktop" ? undefined : `${id}-heading`} className="section-title text-xl sm:text-2xl">
                Deals &amp; promo codes
              </h2>
              <p className="mt-1 text-sm text-muted sm:text-base">
                {deals.length} discount{deals.length === 1 ? "" : "s"} across {firms} prop firm
                {firms === 1 ? "" : "s"}, checked in the last {FRESH_DAYS} days. Copy a code and use it at checkout.
              </p>
            </div>
          </div>
          <Link href="/deals" className="btn btn-primary min-h-12 w-full shrink-0 px-5 sm:w-auto">
            See all deals
            <ChevronRightIcon className="size-4" />
          </Link>
        </div>

        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((d) => {
            const pct = d.minDiscountPct === d.maxDiscountPct ? `${d.maxDiscountPct}%` : `up to ${d.maxDiscountPct}%`;
            return (
              <li key={`${d.firmId}-${d.market}`} className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center gap-3">
                  <FirmBadge name={d.firmName} logo={d.logo} logoBg={d.logoBg} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/funded-accounts/${d.firmId}?market=${d.market}`} className="block truncate font-semibold hover:text-accent">
                      {d.firmName}
                    </Link>
                    <span className="badge badge-promo mt-1">{pct} off</span>
                  </div>
                </div>
                {d.code ? (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-accent/40 bg-accent/5 px-3 py-2">
                    <span className="deal-code truncate font-mono text-base font-bold tracking-wider text-accent">{d.code}</span>
                    <CopyButton value={d.code} label={`Copy code ${d.code}`} variant="outline" className="min-h-9 px-2.5 text-xs">
                      Copy
                    </CopyButton>
                  </div>
                ) : (
                  <p className="rounded-lg border border-dashed border-border px-3 py-2 text-sm text-muted">
                    No code needed. The discount shows on the firm&apos;s page.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        <p className="meta mt-4">Codes can expire without notice. Check the firm&apos;s own page before you buy.</p>
      </div>
    </section>
  );
}
