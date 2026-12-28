import type Stripe from "stripe";
import { getStripe } from "@/lib/pro/stripe";
import { syncCustomer } from "@/lib/pro/subscription";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

// Stripe calls this whenever a subscription starts, renews, fails or ends.
// SECURITY: the signature check proves the message is really from Stripe.
// Don't remove it, and don't parse the body before it.
const EVENTS = [
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
];

export async function POST(request: Request) {
  const stripe = getStripe();
  const admin = createSupabaseAdmin();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !admin || !secret) return new Response("Payments aren't set up", { status: 503 });

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      await request.text(),
      request.headers.get("stripe-signature") ?? "",
      secret,
    );
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  if (!EVENTS.includes(event.type)) return new Response("Ignored");
  const { customer } = event.data.object as { customer?: string | { id: string } | null };
  const customerId = typeof customer === "string" ? customer : customer?.id;
  if (!customerId) return new Response("Ignored");

  try {
    await syncCustomer(stripe, admin, customerId);
  } catch (err) {
    // An error reply makes Stripe send the event again later.
    console.error("[pro] webhook failed", event.type, err instanceof Error ? err.message : err);
    return new Response("Try again", { status: 500 });
  }
  return new Response("OK");
}
