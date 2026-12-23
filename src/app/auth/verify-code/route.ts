import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";
import { PW_OWNER_COOKIE, PW_SKIP_COOKIE, safeNextPath } from "@/lib/supabase/config";
import { settleSignIn } from "@/lib/supabase/first-sign-in";

// Checks the code someone typed from their email and signs them in.
// SECURITY — this runs on the server on purpose: confirming the address and
// cancelling a stranger's password (see settleSignIn) then happen in one
// go. Done from the browser, a tab closed between the two would leave the
// stranger's password working. The code and address are never logged.
//
// Replies { path } on success, or { problem } — which never says whether the
// address has an account (see the note at the top of AuthPanel.tsx).
type Problem = "code" | "busy" | "network";

const fail = (problem: Problem, status: number) => NextResponse.json({ problem }, { status });

export async function POST(request: NextRequest) {
  // Only our own pages may call this, so another site can't sign a visitor
  // in to an account they didn't choose.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return fail("code", 403);

  const body: unknown = await request.json().catch(() => null);
  const { email, code, reset, next } = (body ?? {}) as Record<string, unknown>;
  if (typeof email !== "string" || email.length > 320 || typeof code !== "string" || !/^\d{6,10}$/.test(code)) {
    return fail("code", 400);
  }

  const supabase = await createSupabaseServer();
  if (!supabase) return fail("network", 503);

  const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: reset === true ? "recovery" : "email" });
  if (error) {
    if (error.name === "AuthRetryableFetchError") return fail("network", 502);
    if (error.code === "over_request_rate_limit" || error.status === 429) return fail("busy", 429);
    return fail("code", 400);
  }

  const onward = safeNextPath(typeof next === "string" ? next : null);
  const cookieStore = await cookies();
  const { path, claimed } = await settleSignIn(supabase, data.user, {
    ownerCookie: request.cookies.get(PW_OWNER_COOKIE)?.value,
    skippedPassword: request.cookies.get(PW_SKIP_COOKIE)?.value === "1",
    next: reset === true ? `/welcome/password?reset=1&next=${encodeURIComponent(onward)}` : onward,
  });
  if (claimed && data.user) {
    cookieStore.set(PW_OWNER_COOKIE, data.user.id, { maxAge: 3600, path: "/", sameSite: "lax" });
  }
  return NextResponse.json({ path });
}
