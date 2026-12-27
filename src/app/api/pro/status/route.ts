import { NO_PRO, type ProStatus } from "@/lib/pro/plan";
import { LIVE_MODE, getStripe, isProOpen } from "@/lib/pro/stripe";
import { isProStatus, readSubscription, syncCustomer, type SubscriptionRow } from "@/lib/pro/subscription";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServer } from "@/lib/supabase/server";

/**
 * The paid-for time is over but nothing has told us what happened next, so a
 * message from Stripe went missing. Ask Stripe rather than guess.
 */
async function refreshIfStale(row: SubscriptionRow): Promise<SubscriptionRow> {
  const overdue = isProStatus(row.status) && !!row.current_period_end && Date.parse(row.current_period_end) < Date.now();
  const stripe = getStripe();
  const admin = createSupabaseAdmin();
  if (!overdue || !stripe || !admin) return row;
  try {
    return (await syncCustomer(stripe, admin, row.stripe_customer_id)) ?? row;
  } catch (err) {
    console.error("[pro] refreshing status failed", err instanceof Error ? err.message : err);
    return row;
  }
}

// Is the signed-in person on Pro? Only for showing the icon and labels.
// Anything that is ever locked behind Pro must check again on the server.
export async function GET() {
  const reply = (status: ProStatus) => Response.json(status, { headers: { "Cache-Control": "private, no-store" } });

  const closed: ProStatus = { ...NO_PRO, open: isProOpen(), testMode: !!getStripe() && !LIVE_MODE };
  const supabase = await createSupabaseServer();
  if (!supabase || !getStripe()) return reply(closed);

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return reply(closed);

  const { data: saved, error } = await readSubscription(supabase, auth.user.id);
  if (error) console.error("[pro] reading status failed", error.code);
  if (!saved) return reply(closed);
  const row = await refreshIfStale(saved);

  const pro = isProStatus(row.status);
  return reply({
    ...closed,
    pro,
    hasBilling: row.status !== "none",
    paymentProblem: row.status === "past_due",
    renewsAt: pro && !row.cancel_at ? row.current_period_end : null,
    endsAt: pro ? row.cancel_at : null,
  });
}
