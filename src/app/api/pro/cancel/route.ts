import type { NextRequest } from "next/server";
import { getStripe } from "@/lib/pro/stripe";
import { guarded, openProRequest } from "@/lib/pro/request";
import { cancelAll, isMissingTable, readSubscription } from "@/lib/pro/subscription";

// Ends any subscription immediately. My Hub calls this just before deleting an
// account, because afterwards the person could no longer cancel it themselves.
export async function POST(request: NextRequest) {
  // Payments were never switched on: nothing to cancel.
  if (!getStripe()) return Response.json({ ok: true });
  const ready = await openProRequest(request);
  if (ready instanceof Response) return ready;
  const { user, stripe, admin } = ready;

  return guarded("cancel", async () => {
    const { data: row, error } = await readSubscription(admin, user.id);
    if (error && !isMissingTable(error.code)) throw new Error(`reading subscriptions failed: ${error.code}`);
    if (row) await cancelAll(stripe, row.stripe_customer_id);
    return Response.json({ ok: true });
  });
}
