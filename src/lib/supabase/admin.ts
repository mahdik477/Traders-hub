import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, isSupabaseConfigured } from "./config";

// SECURITY: this client uses the SECRET key, which skips row-level security.
// Its one job is writing the `subscriptions` table, because people must not be
// able to mark themselves as Pro. Never import it from a page or component,
// and never rename the variable to start with NEXT_PUBLIC_.

export function createSupabaseAdmin() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key || !isSupabaseConfigured()) return null;
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
