import "server-only";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { isSameOrigin } from "@/lib/same-origin";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getStripe } from "./stripe";

export type ProProblem = "not-open" | "signed-out" | "age" | "unpaid" | "no-billing" | "failed";

export const problem = (name: ProProblem, status: number) => NextResponse.json({ problem: name }, { status });

/** Run a Stripe/database step; anything thrown is logged without personal data. */
export async function guarded(label: string, step: () => Promise<Response>): Promise<Response> {
  try {
    return await step();
  } catch (err) {
    console.error(`[pro] ${label} failed`, err instanceof Error ? err.message : err);
    return problem("failed", 502);
  }
}

type ProRequest = { user: User; stripe: Stripe; admin: SupabaseClient };

/** The checks every "change something" payment request needs, in one place. */
export async function openProRequest(request: Request): Promise<ProRequest | Response> {
  if (!isSameOrigin(request)) return problem("failed", 403);
  const supabase = await createSupabaseServer();
  const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  if (!data.user) return problem("signed-out", 401);
  const stripe = getStripe();
  const admin = createSupabaseAdmin();
  if (!stripe || !admin) return problem("not-open", 503);
  return { user: data.user, stripe, admin };
}
