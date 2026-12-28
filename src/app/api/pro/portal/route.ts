import type { NextRequest } from "next/server";
import { guarded, openProRequest, problem } from "@/lib/pro/request";
import { readSubscription } from "@/lib/pro/subscription";

// "Manage billing": Stripe's own page for cancelling, changing card and
// downloading invoices. Works even when new sales are switched off.
export async function POST(request: NextRequest) {
  const ready = await openProRequest(request);
  if (ready instanceof Response) return ready;
  const { user, stripe, admin } = ready;

  return guarded("portal", async () => {
    const { data: row, error } = await readSubscription(admin, user.id);
    if (error) throw new Error(`reading subscriptions failed: ${error.code}`);
    if (!row) return problem("no-billing", 404);
    const session = await stripe.billingPortal.sessions.create({
      customer: row.stripe_customer_id,
      return_url: `${request.nextUrl.origin}/my-hub?billing=updated`,
    });
    return Response.json({ url: session.url });
  });
}
