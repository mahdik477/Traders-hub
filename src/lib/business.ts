// Who runs the site, as shown on /contact, /terms, /refunds and /pro.
// Stripe checks that a real business and a way to reach it are on the site.
//
// `null` = not decided yet, and the site simply leaves that line out.
// Real payments stay switched off until legalName, licence and address are filled in
// (see launchBlockers in src/lib/pro/stripe.ts). They must match the trade
// licence or permit exactly. Never guess them.

export const BUSINESS: {
  legalName: string | null;
  /** The licence or permit number, with who issued it. */
  licence: string | null;
  address: string | null;
  phone: string | null;
  supportEmail: string;
} = {
  legalName: null,
  licence: null,
  address: null,
  phone: null,
  // The only address published so far. Swap for a support@ inbox once one exists.
  supportEmail: "privacy@tolatrade.com",
};
