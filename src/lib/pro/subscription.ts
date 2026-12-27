import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type Stripe from "stripe";
import { LIVE_MODE } from "./stripe";

// Keeps our `subscriptions` table matching Stripe. Stripe is always the
// source of truth: we never work out someone's status from what an event or
// the browser says, we ask Stripe and store the answer. That makes repeated
// or out-of-order events harmless.

export type SubscriptionRow = {
  stripe_customer_id: string;
  status: string;
  current_period_end: string | null;
  cancel_at: string | null;
};

const COLUMNS = "stripe_customer_id, status, current_period_end, cancel_at";

/** past_due = a renewal failed and Stripe is still retrying, so Pro stays on. */
const PRO_STATUSES = ["active", "trialing", "past_due"];
const ENDED_STATUSES = ["canceled", "incomplete_expired"];

export const isProStatus = (status: string | undefined) => !!status && PRO_STATUSES.includes(status);

/** Postgres / Supabase: the table hasn't been created yet. */
export const isMissingTable = (code: string | undefined) => code === "42P01" || code === "PGRST205";
const FOREIGN_KEY_VIOLATION = "23503";

/** The person's row for the current mode (test and live are kept apart). */
export function readSubscription(db: SupabaseClient, userId: string) {
  return db
    .from("subscriptions")
    .select(COLUMNS)
    .eq("user_id", userId)
    .eq("livemode", LIVE_MODE)
    .maybeSingle<SubscriptionRow>();
}

const toIso = (seconds: number | null | undefined) => (seconds ? new Date(seconds * 1000).toISOString() : null);

/** The subscription that decides someone's status: a working one first, then the newest. */
function pickSubscription(subs: Stripe.Subscription[]): Stripe.Subscription | undefined {
  const rank = (s: Stripe.Subscription) => {
    const i = PRO_STATUSES.indexOf(s.status);
    return i === -1 ? PRO_STATUSES.length : i;
  };
  return [...subs].sort((a, b) => rank(a) - rank(b) || b.created - a.created)[0];
}

const listSubscriptions = async (stripe: Stripe, customer: string) =>
  (await stripe.subscriptions.list({ customer, status: "all", limit: 100 })).data;

/** Close payment pages left open in other tabs, so they can't be paid any more. */
export async function closeCheckouts(stripe: Stripe, customer: string) {
  const open = await stripe.checkout.sessions.list({ customer, status: "open", limit: 100 });
  for (const session of open.data) await stripe.checkout.sessions.expire(session.id);
}

/** Stop every subscription now, with no further charges. */
export async function cancelAll(stripe: Stripe, customer: string) {
  await closeCheckouts(stripe, customer);
  for (const sub of await listSubscriptions(stripe, customer)) {
    if (!ENDED_STATUSES.includes(sub.status)) await stripe.subscriptions.cancel(sub.id);
  }
}

async function findUserId(stripe: Stripe, admin: SupabaseClient, customerId: string): Promise<string | null> {
  const customer = await stripe.customers.retrieve(customerId);
  const fromStripe = customer.deleted ? undefined : customer.metadata.tola_user_id;
  if (fromStripe) return fromStripe;
  const { data, error } = await admin
    .from("subscriptions")
    .select("user_id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle<{ user_id: string }>();
  if (error) throw new Error(`reading subscriptions failed: ${error.code}`);
  return data?.user_id ?? null;
}

/**
 * Copy a customer's current state from Stripe into our table. Returns null
 * when the customer isn't one of ours. Throws if the save fails, so the
 * webhook replies with an error and Stripe tries again later.
 */
export async function syncCustomer(
  stripe: Stripe,
  admin: SupabaseClient,
  customerId: string,
): Promise<SubscriptionRow | null> {
  const userId = await findUserId(stripe, admin, customerId);
  if (!userId) return null;

  const sub = pickSubscription(await listSubscriptions(stripe, customerId));
  const periodEnd = sub ? Math.max(...sub.items.data.map((item) => item.current_period_end)) : null;
  const row: SubscriptionRow = {
    stripe_customer_id: customerId,
    status: sub?.status ?? "none",
    current_period_end: toIso(periodEnd),
    cancel_at: toIso(sub?.cancel_at ?? (sub?.cancel_at_period_end ? periodEnd : null)),
  };

  const { error } = await admin
    .from("subscriptions")
    .upsert(
      { user_id: userId, livemode: LIVE_MODE, ...row, updated_at: new Date().toISOString() },
      { onConflict: "user_id,livemode" },
    );
  if (error?.code === FOREIGN_KEY_VIOLATION) {
    // The account has been deleted. Never keep charging someone who has gone.
    await cancelAll(stripe, customerId);
    return null;
  }
  if (error) throw new Error(`saving subscription failed: ${error.code}`);
  return row;
}
