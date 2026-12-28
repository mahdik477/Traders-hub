// Offers with a stated last day (promoEnds) are taken off every page once that
// day has passed. Browser-safe: used when the site is built and again by the
// visitor's clock, because pages are only rebuilt when the site changes.
// Days are counted in UTC, so an offer can stay up a few hours into the next
// day in the UAE.

import type { FirmView } from "./propfirm-types";

export function promoEnded(ends: string | null, now: Date): boolean {
  return ends != null && ends < now.toISOString().slice(0, 10);
}

/** The same firm with any ended offer removed: full prices only, no code. */
export function withoutEndedPromos(firm: FirmView, now: Date): FirmView {
  if (!firm.markets.some((m) => promoEnded(m.promoEnds, now))) return firm;
  return {
    ...firm,
    markets: firm.markets.map((m) =>
      !promoEnded(m.promoEnds, now)
        ? m
        : {
            ...m,
            promoCode: null,
            promoTerms: null,
            promoPercent: null,
            promoEnds: null,
            challenges: m.challenges.map((c) => ({
              ...c,
              tiers: c.tiers.map((t) => ({
                ...t,
                promoCode: null,
                prices: t.prices.map((p) => ({ ...p, discounted: null, discountLabel: null, discountedAmount: null })),
                accounts: t.accounts.map((a) => ({ ...a, promoPrice: null, lowestPrice: a.standardPrice ?? a.lowestPrice })),
              })),
            })),
          },
    ),
  };
}
