// Rows for the homepage price table: the lowest full-price challenge at each
// partner firm. Full price first; a code price is only ever shown under it.

import type { FirmView } from "./propfirm-types";
import type { Account } from "./propfirm-filters";

export type HomeFirmRow = {
  id: string;
  name: string;
  logo: string | null;
  logoBg: "white" | "dark";
  size: string;
  split: number | null;
  checked: string | null;
  currency: string;
  full: number;
  promo: number | null;
  promoLabel: string;
  monthly: boolean;
};

const ROWS = 8;

export function homeFirmRows(
  firms: FirmView[],
  partnerIds: readonly string[],
  accountsOf: (firm: FirmView) => Account[],
): HomeFirmRow[] {
  const rows: HomeFirmRow[] = [];
  for (const id of partnerIds) {
    if (rows.length === ROWS) break;
    const firm = firms.find((f) => f.id === id);
    if (!firm) continue;
    const priced = accountsOf(firm).flatMap((a) => {
      const full = a.standardPrice ?? a.lowestPrice;
      return full == null ? [] : [{ ...a, full }];
    });
    if (priced.length === 0) continue;
    const cheapest = priced.reduce((best, a) => (a.full < best.full ? a : best));
    rows.push({
      id: firm.id,
      name: firm.name,
      logo: firm.logo,
      logoBg: firm.logoBg,
      size: `${cheapest.size / 1000}K`,
      // The split belongs to the same plan as the price, not the firm's best plan.
      split: cheapest.profitSplit,
      checked: firm.lastVerified,
      currency: firm.currency,
      full: cheapest.full,
      promo: cheapest.standardPrice != null ? cheapest.promoPrice : null,
      promoLabel: cheapest.discountLabel?.startsWith("with code") ? cheapest.discountLabel : "with the current promo",
      monthly: cheapest.monthly,
    });
  }
  return rows.sort((a, b) => a.name.localeCompare(b.name));
}

export function formatCheckedDate(iso: string | null): string {
  if (!iso) return "Not recorded";
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}
