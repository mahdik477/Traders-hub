import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";
import { PW_OWNER_COOKIE, PW_SKIP_COOKIE, safeNextPath } from "@/lib/supabase/config";
import { settleSignIn } from "@/lib/supabase/first-sign-in";

// Where Google sends people back (and the links in any older emails; new
// emails carry a code that is typed on the site instead). Supabase hands us
// a one-time code; we swap it for a session (stored in cookies) and send the
// visitor on to the page they came from. Any problem lands on /sign-in with
// a short error key, never with the raw code or token in the address.
// The "untrusted password" safety step lives in settleSignIn().
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNextPath(searchParams.get("next"));
  const supabase = await createSupabaseServer();

  if (!supabase) {
    return NextResponse.redirect(`${origin}/sign-in?error=not-configured`);
  }

  const code = searchParams.get("code");
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { path, claimed } = await settleSignIn(supabase, data.user, {
        ownerCookie: request.cookies.get(PW_OWNER_COOKIE)?.value,
        skippedPassword: request.cookies.get(PW_SKIP_COOKIE)?.value === "1",
        next,
      });
      if (claimed && data.user) {
        (await cookies()).set(PW_OWNER_COOKIE, data.user.id, { maxAge: 3600, path: "/", sameSite: "lax" });
      }
      return NextResponse.redirect(`${origin}${path}`);
    }
  }

  const reason = searchParams.get("error_description") ?? searchParams.get("error");
  const key = reason && /expired|invalid/i.test(reason) ? "expired" : "link";
  return NextResponse.redirect(`${origin}/sign-in?error=${key}&next=${encodeURIComponent(next)}`);
}
