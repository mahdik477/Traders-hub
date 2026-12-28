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

/** Stripe doesn't have this customer any more (or never did, on this account). */
export const isGone = (err: unknown) => (err as { code?: string } | null)?.code === "resource_missing";

const COLUMNS = "stripe_customer_id, status, current_period_end, cancel_at";

/** past_due = a renewal failed and Stripe is still retrying, so Pro stays on. */
const PRO_STATUSES = ["active", "trialing", "past_due"];
const ENDED_STATUSES = ["canceled", "incomplete_expired"];
/** Not Pro, but the plan still exists: settling the bill would bring it back. */
const UNPAID_STATUSES = ["unpaid", "paused"];

export const isProStatus = (status: string) => PRO_STATUSES.includes(status);
/** Could still take money: anything that has started and not ended. */
export const isLivePlan = (status: string) => status !== "none" && !ENDED_STATUSES.includes(status);
export const isUnpaidStatus = (status: string) => UNPAID_STATUSES.includes(status);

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

/**
 * The subscription that decides someone's status: a working one, then an
 * unpaid one, then the newest. `extra` holds any other working ones: nobody
 * should ever be paying twice.
 */
function sortSubscriptions(subs: Stripe.Subscription[]) {
  const newestFirst = [...subs].sort((a, b) => b.created - a.created);
  // Of several working ones, keep the first they bought.
  const working = newestFirst.filter((s) => isProStatus(s.status)).reverse();
  return {
    main: working[0] ?? newestFirst.find((s) => isUnpaidStatus(s.status)) ?? newestFirst[0],
    extra: working.slice(1),
  };
}

const listSubscriptions = async (stripe: Stripe, customer: string) =>
  (await stripe.subscriptions.list({ customer, status: "all", limit: 100 })).data;

/**
 * Leave only the newest unpaid payment page open and return its address, so
 * pressing "Get Pro" in two tabs can't end in two payments. Both tabs work out
 * the same winner, whichever asks first.
 */
export async function keepNewestCheckout(stripe: Stripe, customer: string): Promise<string | null> {
  const { data } = await stripe.checkout.sessions.list({ customer, status: "open", limit: 100 });
  const [newest, ...older] = data.sort((a, b) => b.created - a.created || (a.id < b.id ? 1 : -1));
  for (const session of older) await stripe.checkout.sessions.expire(session.id);
  return newest?.url ?? null;
}

/** Stop every subscription and close every payment page, with no further charges. */
export async function cancelAll(stripe: Stripe, customer: string) {
  try {
    const open = await stripe.checkout.sessions.list({ customer, status: "open", limit: 100 });
    for (const session of open.data) await stripe.checkout.sessions.expire(session.id);
    for (const sub of await listSubscriptions(stripe, customer)) {
      if (!ENDED_STATUSES.includes(sub.status)) await stripe.subscriptions.cancel(sub.id);
    }
  } catch (err) {
    if (!isGone(err)) throw err; // no such customer: nothing to cancel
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

  const readAt = new Date().toISOString();
  const { main: sub, extra } = sortSubscriptions(await listSubscriptions(stripe, customerId));
  for (const duplicate of extra) {
    // Stops it renewing. The payment itself needs refunding by hand in Stripe.
    await stripe.subscriptions.cancel(duplicate.id);
    console.error("[pro] cancelled a duplicate subscription, please refund it in Stripe:", duplicate.id);
  }
  const periodEnd = sub ? Math.max(...sub.items.data.map((item) => item.current_period_end)) : null;
  const row: SubscriptionRow = {
    stripe_customer_id: customerId,
    status: sub?.status ?? "none",
    current_period_end: toIso(periodEnd),
    cancel_at: toIso(sub?.cancel_at ?? (sub?.cancel_at_period_end ? periodEnd : null)),
  };

  const { error } = await admin.rpc("save_subscription", {
    p_user_id: userId,
    p_livemode: LIVE_MODE,
    p_customer: row.stripe_customer_id,
    p_status: row.status,
    p_period_end: row.current_period_end,
    p_cancel_at: row.cancel_at,
    p_read_at: readAt,
  });
  if (error?.code === FOREIGN_KEY_VIOLATION) {
    // The account has been deleted. Never keep charging someone who has gone.
    await cancelAll(stripe, customerId);
    return null;
  }
  if (error) throw new Error(`saving subscription failed: ${error.code}`);
  return row;
}
