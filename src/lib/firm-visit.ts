import type { FirmView } from "./propfirm-types";

/** Where "Visit site" goes. An affiliate link is a paid placement. Otherwise
 *  the button uses the firm's public website and is not marked sponsored. */
export function firmVisit(
  firm: Pick<FirmView, "id" | "affiliateLink" | "website">,
): { href: string; sponsored: boolean } | null {
  if (firm.affiliateLink) return { href: firm.affiliateLink, sponsored: true };
  if (firm.website) return { href: firm.website, sponsored: false };
  return null;
}
