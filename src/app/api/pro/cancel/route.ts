import { cancelAll, isLivePlan, isMissingTable } from "@/lib/pro/subscription";
import { guarded, problem } from "@/lib/pro/request";
import { LIVE_MODE, getStripe } from "@/lib/pro/stripe";
import { isSameOrigin } from "@/lib/same-origin";
import { createSupabaseServer } from "@/lib/supabase/server";

type Plan = { stripe_customer_id: string; status: string; livemode: boolean };

// Ends any subscription immediately. The site calls this just before deleting
// an account, because afterwards the person could no longer cancel it
// themselves. It must only say OK when nothing can keep charging them, even on
// a preview or with the Stripe key missing. Reads the person's own row, so it
// doesn't need the secret Supabase key.
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return problem("failed", 403);
  const supabase = await createSupabaseServer();
  const { data: auth } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  if (!supabase || !auth.user) return problem("signed-out", 401);
  const userId = auth.user.id;

  return guarded("cancel", async () => {
    const { data, error } = await supabase
      .from("subscriptions")
      .select("stripe_customer_id, status, livemode")
      .eq("user_id", userId)
      .returns<Plan[]>();
    // Payments were never set up: nothing to cancel.
    if (error && isMissingTable(error.code)) return Response.json({ ok: true });
    if (error) throw new Error(`reading subscriptions failed: ${error.code}`);

    const stripe = getStripe();
    for (const plan of data) {
      if (stripe && plan.livemode === LIVE_MODE) {
        await cancelAll(stripe, plan.stripe_customer_id);
      } else if (plan.livemode && isLivePlan(plan.status)) {
        throw new Error("a real subscription exists, but this copy of the site can't reach it in Stripe");
      }
    }
    return Response.json({ ok: true });
  });
}
