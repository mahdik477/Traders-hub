import type { NextRequest } from "next/server";
import { guarded, openProRequest, problem } from "@/lib/pro/request";
import { readSubscription, syncCustomer } from "@/lib/pro/subscription";

// Called when someone comes back from Stripe, so Pro shows straight away even
// if Stripe's own message to us (the webhook) is a few seconds behind. It only
// ever asks Stripe about the signed-in person, so it can't be used to cheat.
export async function POST(request: NextRequest) {
  const ready = await openProRequest(request);
  if (ready instanceof Response) return ready;
  const { user, stripe, admin } = ready;

  return guarded("sync", async () => {
    const { data: row, error } = await readSubscription(admin, user.id);
    if (error) throw new Error(`reading subscriptions failed: ${error.code}`);
    if (!row) return problem("no-billing", 404);
    await syncCustomer(stripe, admin, row.stripe_customer_id);
    return Response.json({ ok: true });
  });
}
