import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Delete the signed-in person's account. Any Pro subscription is ended first:
 * afterwards they could no longer cancel it and would keep being charged. If
 * that fails, nothing is deleted. The only way the site should delete accounts.
 */
export async function deleteAccount(supabase: SupabaseClient): Promise<"deleted" | "nothing-changed" | "pro-ended-only"> {
  const cancelled = await fetch("/api/pro/cancel", { method: "POST" }).then((r) => r.ok, () => false);
  if (!cancelled) return "nothing-changed";
  const { error } = await supabase.rpc("delete_my_account");
  return error ? "pro-ended-only" : "deleted";
}
