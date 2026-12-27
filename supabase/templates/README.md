# TolaTrade email templates (Supabase Auth)

Branded versions of the emails Supabase sends when someone signs up or signs in. They are
**not used until a founder pastes them into Supabase** — nothing in the site
code sends email.

| File | Supabase template | Subject line to paste |
|---|---|---|
| `magic-link.html` | Magic Link | `Your TolaTrade sign-in code` |
| `confirm-signup.html` | Confirm signup | `Your TolaTrade sign-up code` |
| `reset-password.html` | Reset Password | `Your TolaTrade password reset code` |

`preview.html` shows all three side by side — open it in a browser to check
how they look. It is for us only and is never sent.

## How to install (2 minutes)

1. Supabase dashboard → your project → **Authentication → Emails**
   (older dashboards: **Email Templates**).
2. For each row above: open that template, paste the subject, switch the body
   to the HTML/source view, delete what's there, paste the whole file, **Save**.
3. **Authentication → URL Configuration**: make sure **Site URL** is your live
   site address and **Redirect URLs** includes
   `http://localhost:3000/auth/callback**` and
   `https://www.tolatrade.com/auth/callback**` (plus your Vercel preview pattern,
   e.g. `https://*-mahdik477.vercel.app/auth/callback**`).
4. Send yourself a code from `/sign-up` (new address) and from `/sign-in`
   (an address that already has an account) and check both on your phone and
   laptop. `/sign-in` sends nothing to an address without an account.

## Rules for editing these

- Inline styles only, tables for layout — email apps ignore `<style>`, CSS
  variables and web fonts.
- No images (they're often blocked) and no tracking pixels.
- Keep `{{ .Token }}` (the code) and the disclaimer line in the footer.
  Don't add `{{ .ConfirmationURL }}` back: some email apps open links by
  themselves to scan them, which uses up the code before it can be typed.
- These are account emails, not marketing — never add offers or promotions.
  Any marketing email would need an unsubscribe link and an opt-in (see
  CLAUDE.md).
- Regenerate all three from one layout rather than hand-editing one, so they
  stay consistent.

## Sending from our own domain (Resend)

Supabase's built-in sender only delivers to our own team, a few emails an
hour. Real sign-ups need Resend connected:

1. Resend → **Domains**: `tolatrade.com` must say **Verified**, with open
   tracking and click tracking both **off** (the privacy page says so).
2. Connect Resend to Supabase, one of two ways:
   - Resend → **Settings → Integrations → Supabase**, and follow the steps; or
   - by hand: Resend → **API Keys** → create one with **Sending access** only,
     then Supabase → **Authentication → Emails → SMTP Settings**: sender email
     `login@tolatrade.com`, sender name `TolaTrade`, host `smtp.resend.com`, port
     `465`, username `resend`, password = that key. Paste the key only there,
     never into chat, a file or GitHub.
3. Supabase → **Authentication → Sign In / Providers → Email**: **Email OTP
   length** 6 and **Email OTP expiration** 3600 seconds.
4. Supabase → **Authentication → Rate Limits**: raise emails per hour if
   needed. Resend's free plan allows 100 emails a day.
   Codes are checked by our server, so if people see "Too many requests"
   when typing a code, raise **token verifications** on the same page.

**The site and these templates must change together.** The site asks for a
code, so an old template that only has a link leaves people stuck.
