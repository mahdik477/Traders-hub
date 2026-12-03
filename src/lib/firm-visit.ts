import type { FirmView } from "./propfirm-types";

// Bulenox and LeeLoo are listed, but we have no payout method for their
// affiliate programmes, so Visit site goes to the public website and they
// are not marked Recommended. Every other firm still hides Visit site when
// affiliate_link is empty.
const PUBLIC_SITE_VISIT = new Set(["bulenox", "leeloo-trading"]);

export function firmVisit(
  firm: Pick<FirmView, "id" | "affiliateLink" | "website">,
): { href: string; sponsored: boolean } | null {
  if (firm.affiliateLink) return { href: firm.affiliateLink, sponsored: true };
  if (firm.website && PUBLIC_SITE_VISIT.has(firm.id)) return { href: firm.website, sponsored: false };
  return null;
}
