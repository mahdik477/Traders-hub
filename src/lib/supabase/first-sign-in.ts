import type { SupabaseClient, User } from "@supabase/supabase-js";

// What happens straight after someone proves an address is theirs. Shared by
// the two ways that can happen, so the safety step can't be forgotten in one:
//   * typing the emailed code (/auth/verify-code);
//   * Google, or a link from an older email (/auth/callback).
// Both run on the server, so closing the tab can't interrupt it.
//
// SECURITY — don't remove the "untrusted password" step below.
// Anyone can type someone else's address on /sign-up together with a
// password of their own, and never see the email. Supabase keeps that
// password on the unconfirmed account. If the real owner later signs up and
// confirms their address, the stranger's password would still work.
// So: the first time an address is confirmed, we only keep the password if
// it was typed in this same browser a moment ago (the PW_OWNER_COOKIE,
// which holds that account's id). Otherwise the password is replaced with a
// random one nobody knows, and the person is offered "Choose a password".

// "The email was confirmed less than this long before the sign-in" means
// "this is the very first time this address has been confirmed".
const FIRST_CONFIRMATION_MS = 5 * 60 * 1000;

/** A long random password nobody knows — used to cancel an untrusted one. */
function unknowablePassword(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return `${btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}aA1!`;
}

export async function settleSignIn(
  supabase: SupabaseClient,
  user: User | null,
  { ownerCookie, skippedPassword, next }: { ownerCookie: string | undefined; skippedPassword: boolean; next: string },
): Promise<{
  /** Where to send the person now (always a path on this site). */
  path: string;
  /** True when an untrusted password was cancelled: set PW_OWNER_COOKIE to the user id. */
  claimed: boolean;
}> {
  const welcome = `/welcome/password?next=${encodeURIComponent(next)}`;
  let hasPassword = user?.user_metadata?.has_password === true;
  let claimed = false;

  const confirmedAt = Date.parse(user?.email_confirmed_at ?? "");
  const signedInAt = Date.parse(user?.last_sign_in_at ?? "");
  const firstConfirmation =
    Number.isFinite(confirmedAt) && Number.isFinite(signedInAt) && Math.abs(signedInAt - confirmedAt) < FIRST_CONFIRMATION_MS;
  const typedHere = !!user && ownerCookie === user.id;

  if (user && firstConfirmation && !typedHere) {
    const cancel = () => supabase.auth.updateUser({ password: unknowablePassword(), data: { has_password: false } });
    let { error } = await cancel();
    if (error) ({ error } = await cancel()); // one retry, in case of a blip
    if (error) {
      // Couldn't cancel it — make choosing a new password the next step
      // (no "Skip"), which replaces whatever was there.
      return { path: `/welcome/password?reset=1&next=${encodeURIComponent(next)}`, claimed: false };
    }
    hasPassword = false;
    // From here on this browser is the one that owns the password, so a
    // second sign-in in the next few minutes doesn't cancel a password the
    // person has just chosen.
    claimed = true;
  }

  // First time in and no password yet → offer one straight away (optional;
  // "Skip for now" sets a cookie so we stop asking). A password reset is
  // already on its way to /welcome/password itself.
  if (!hasPassword && !skippedPassword && !next.startsWith("/welcome/password")) return { path: welcome, claimed };
  return { path: next, claimed };
}
