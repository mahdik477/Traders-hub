// Who runs the site, as it must appear on the Terms, About, Contact and
// Privacy pages, and (later) on Stripe. Stripe needs the business name here to
// match the trade licence exactly, so leave a field null until it is confirmed.
// A null field shows as a visible "[… to be added]" placeholder.
//
// DO NOT fill these in until the licence and lawyer questions are settled.

export const BUSINESS = {
  /** Legal name exactly as on the trade licence. */
  legalName: null as string | null,
  /** e.g. "Dubai Economy and Tourism" or a free zone authority. */
  licensingAuthority: null as string | null,
  licenceNumber: null as string | null,
  /** Emirate whose courts and laws govern the Terms, e.g. "Dubai". */
  emirate: null as string | null,
  /** Registered address from the licence. */
  address: null as string | null,
  /** General contact address on a domain we own. */
  contactEmail: null as string | null,
  /** Privacy requests. Can be the same as contactEmail. */
  privacyEmail: null as string | null,
};

export function placeholder(value: string | null, label: string): string {
  return value ?? `[${label} to be added]`;
}
