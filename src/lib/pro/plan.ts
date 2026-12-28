import { SITE_NAME } from "@/lib/sections";

// What the Pro plan is called and what it includes. Edit this file to change
// the words on /pro. The PRICE is not here on purpose: it is read from Stripe,
// so the page can never show one price and charge another. Browser-safe.

export const PRO_NAME = `${SITE_NAME} Pro`;

/** What people get. Only list things that already work. */
export const PRO_BENEFITS: { title: string; detail: string }[] = [
  {
    title: "Pro account icon",
    detail: "Your account icon turns gold with a Pro tag, at the top of every page.",
  },
  {
    title: "Pro in My Hub",
    detail: "My Hub shows your Pro status, next payment date and billing controls.",
  },
];

/**
 * Set to true once the founders have agreed the final list above. Until then
 * /pro says more is being decided, and real payments can't be switched on.
 */
export const PRO_BENEFITS_FINAL = false;

/** Full refund if asked for within this many days of the first payment. */
export const REFUND_DAYS = 14;

/** Shown by the browser after a payment, or a visit to Stripe's billing page. */
export type ProStatus = {
  /** Can people buy Pro right now? */
  open: boolean;
  /** Stripe test mode: no real money moves. */
  testMode: boolean;
  pro: boolean;
  /** There is a Stripe customer, so the billing page can be opened. */
  hasBilling: boolean;
  /** The last payment failed and Stripe is retrying it. Still Pro meanwhile. */
  paymentProblem: boolean;
  /** Next payment date (ISO), when the plan is renewing. */
  renewsAt: string | null;
  /** Last day of Pro (ISO), when the plan has been cancelled. */
  endsAt: string | null;
};

export const NO_PRO: ProStatus = {
  open: false,
  testMode: false,
  pro: false,
  hasBilling: false,
  paymentProblem: false,
  renewsAt: null,
  endsAt: null,
};
