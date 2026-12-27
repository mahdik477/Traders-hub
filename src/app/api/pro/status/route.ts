import { NO_PRO, type ProStatus } from "@/lib/pro/plan";
import { LIVE_MODE, getStripe, isProOpen } from "@/lib/pro/stripe";
import { isProStatus, readSubscription } from "@/lib/pro/subscription";
import { createSupabaseServer } from "@/lib/supabase/server";

// Is the signed-in person on Pro? Only for showing the icon and labels.
// Anything that is ever locked behind Pro must check again on the server.
export async function GET() {
  const reply = (status: ProStatus) => Response.json(status, { headers: { "Cache-Control": "private, no-store" } });

  const closed: ProStatus = { ...NO_PRO, open: isProOpen(), testMode: !!getStripe() && !LIVE_MODE };
  const supabase = await createSupabaseServer();
  if (!supabase || !getStripe()) return reply(closed);

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return reply(closed);

  const { data: row, error } = await readSubscription(supabase, auth.user.id);
  if (error) console.error("[pro] reading status failed", error.code);
  if (!row) return reply(closed);

  const pro = isProStatus(row.status);
  return reply({
    ...closed,
    pro,
    hasBilling: true,
    paymentProblem: row.status === "past_due",
    renewsAt: pro && !row.cancel_at ? row.current_period_end : null,
    endsAt: pro ? row.cancel_at : null,
  });
}
