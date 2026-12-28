import "server-only";
import Stripe from "stripe";
import { BUSINESS } from "@/lib/business";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PRO_BENEFITS_FINAL } from "./plan";

// The connection to Stripe, and the rules for when Pro can be sold. With no
// STRIPE_SECRET_KEY set, everything about payments stays switched off.

const secretKey = process.env.STRIPE_SECRET_KEY ?? "";

/** Real money (a live key), as opposed to Stripe's test mode. */
export const LIVE_MODE = /^(sk|rk)_live_/.test(secretKey);

let client: Stripe | null = null;

export function getStripe(): Stripe | null {
  if (!secretKey) return null;
  client ??= new Stripe(secretKey, {
    httpClient: Stripe.createFetchHttpClient(),
    maxNetworkRetries: 2,
  });
  return client;
}

/** What still has to be done before real payments can open. */
export function launchBlockers(): string[] {
  const missing: string[] = [];
  if (!BUSINESS.legalName) missing.push("the business name (src/lib/business.ts)");
  if (!BUSINESS.licence) missing.push("the licence or permit (src/lib/business.ts)");
  if (!BUSINESS.address) missing.push("the business address (src/lib/business.ts)");
  if (!PRO_BENEFITS_FINAL) missing.push("the final list of what Pro includes (src/lib/pro/plan.ts)");
  if (!process.env.STRIPE_WEBHOOK_SECRET) missing.push("STRIPE_WEBHOOK_SECRET");
  return missing;
}

/**
 * Can people start a new subscription? Existing subscribers can always reach
 * their billing page, whatever this says.
 *   * Live key: only when nothing in launchBlockers() is missing.
 *   * Test key: on previews and localhost, never on the public site, where
 *     anyone could get Pro with Stripe's published test card.
 */
export function isProOpen(): boolean {
  if (!secretKey || !process.env.STRIPE_PRO_PRICE_ID || !process.env.SUPABASE_SECRET_KEY) return false;
  if (!isSupabaseConfigured()) return false;
  if (LIVE_MODE) return launchBlockers().length === 0;
  return process.env.VERCEL_ENV !== "production";
}

/** The price as people will be charged it, read from Stripe: "AED 29.00", "month". */
export async function getProPrice(): Promise<{ amount: string; period: string } | null> {
  const stripe = getStripe();
  const id = process.env.STRIPE_PRO_PRICE_ID;
  if (!stripe || !id) return null;
  try {
    const { unit_amount, currency, recurring } = await stripe.prices.retrieve(id);
    if (unit_amount === null || !recurring) return null;
    const format = new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: currency.toUpperCase(),
      // "AED 29.00", never a bare symbol: "$" alone doesn't say which dollar.
      currencyDisplay: "code",
    });
    const digits = format.resolvedOptions().maximumFractionDigits ?? 2;
    const { interval, interval_count } = recurring;
    return {
      amount: format.format(unit_amount / 10 ** digits).replace(/\u00a0/g, " "),
      period: interval_count === 1 ? interval : `${interval_count} ${interval}s`,
    };
  } catch (err) {
    console.error("[pro] couldn't read the price from Stripe", err instanceof Error ? err.message : err);
    return null;
  }
}
