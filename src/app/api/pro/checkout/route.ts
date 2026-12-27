import type { NextRequest } from "next/server";
import type Stripe from "stripe";
import { guarded, openProRequest, problem } from "@/lib/pro/request";
import { isProOpen } from "@/lib/pro/stripe";
import { isGone, isProStatus, isUnpaidStatus, keepNewestCheckout, readSubscription, syncCustomer } from "@/lib/pro/subscription";

/** The saved customer, if Stripe still has it. */
async function existingCustomer(stripe: Stripe, id: string | undefined): Promise<string | null> {
  if (!id) return null;
  try {
    return (await stripe.customers.retrieve(id)).deleted ? null : id;
  } catch (err) {
    if (isGone(err)) return null;
    throw err;
  }
}

// "Get Pro": makes a payment page on Stripe's own site and replies with its
// address. Card details are typed on Stripe, never here.
export async function POST(request: NextRequest) {
  const ready = await openProRequest(request);
  if (ready instanceof Response) return ready;
  const { user, stripe, admin } = ready;
  const price = process.env.STRIPE_PRO_PRICE_ID;
  if (!isProOpen() || !price) return problem("not-open", 503);

  return guarded("checkout", async () => {
    // Adults only: the 18+ box must have been ticked.
    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("age_confirmed_at")
      .eq("user_id", user.id)
      .maybeSingle<{ age_confirmed_at: string | null }>();
    if (profileError) throw new Error(`reading profile failed: ${profileError.code}`);
    if (!profile?.age_confirmed_at) return problem("age", 403);

    const { data: row, error } = await readSubscription(admin, user.id);
    if (error) throw new Error(`reading subscriptions failed: ${error.code}`);

    // One Stripe customer per account. The idempotency key means a double
    // click can't create two.
    const customer =
      (await existingCustomer(stripe, row?.stripe_customer_id)) ??
      (
        await stripe.customers.create(
          { email: user.email, metadata: { tola_user_id: user.id } },
          { idempotencyKey: `tola-customer-${user.id}-${row?.stripe_customer_id ?? "first"}` },
        )
      ).id;

    // Never sell a second subscription to someone who already has one.
    const current = await syncCustomer(stripe, admin, customer);
    if (!current) throw new Error("the account no longer exists");
    if (isProStatus(current.status)) return Response.json({ url: "/my-hub" });
    if (isUnpaidStatus(current.status)) return problem("unpaid", 409);

    const { origin } = request.nextUrl;
    await stripe.checkout.sessions.create({
      mode: "subscription",
      customer,
      line_items: [{ price, quantity: 1 }],
      success_url: `${origin}/my-hub?billing=welcome`,
      cancel_url: `${origin}/pro`,
      custom_text: {
        submit: {
          message: `Renews automatically until you cancel. By subscribing you agree to the terms and refund policy at ${request.nextUrl.host}/terms and /refunds.`,
        },
      },
    });
    const url = await keepNewestCheckout(stripe, customer);
    if (!url) throw new Error("no open payment page");
    return Response.json({ url });
  });
}
