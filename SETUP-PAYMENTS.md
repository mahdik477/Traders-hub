# Setting up Pro payments (Stripe), click by click

Until these steps are done, `/pro` says "Not on sale yet" and nobody can pay.
Test everything in Stripe's **test mode** first: it uses pretend cards and no
real money. You don't need a trade licence for test mode. You do for real
payments.

**Secret keys:** three of the values below are secret. Paste them straight into
Vercel. Never send them in a chat, an email or a commit.

## Part 1. Add the database table (2 min)

Supabase → **SQL Editor** → **New query** → paste all of
`supabase/migrations/2026-12-27-subscriptions.sql` → **Run**. It adds one table,
`subscriptions`, and changes nothing else.

## Part 2. Make the Pro product in Stripe test mode (5 min)

1. Create an account at <https://dashboard.stripe.com/register> and stay in the
   test environment (Stripe shows a banner saying so).
2. **Product catalogue → Create product.** Name: `TolaTrade Pro`. Pricing:
   **Recurring**, monthly, your price, currency **AED**.
3. Open the product, open its price and copy the ID that starts with `price_`.
   To change the price later, make a new price and swap this ID. People who have
   already subscribed stay on their old price.
4. **Developers → API keys**: copy the **Secret key** (`sk_test_…`).
5. **Settings → Billing → Customer portal**: allow customers to **cancel
   subscriptions** (at the end of the billing period), **update payment
   methods** and **see invoices**, then **Save**. "Manage or cancel" fails until
   this is saved once.

6. **Settings → Billing → Subscriptions and emails → failed payments**: after all
   retries fail, choose **cancel the subscription**. Our terms promise this.

## Part 3. Put the values in Vercel (5 min)

Vercel → the project → **Settings → Environment Variables**. Tick **Preview**
only for the test values:

| Name | Value |
|---|---|
| `STRIPE_SECRET_KEY` | the `sk_test_…` key |
| `STRIPE_PRO_PRICE_ID` | the `price_…` ID |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → secret key |

Then redeploy the preview. (Test keys never open Pro on the public site, because
anyone could "buy" it with Stripe's published test card.)

## Part 4. Test it on the preview link

1. Sign in, open `/pro`, choose **Get TolaTrade Pro**.
2. Pay with card `4242 4242 4242 4242`, any future date, any CVC.
3. You land in My Hub: "You're on TolaTrade Pro", a gold icon with a Pro tag, and
   the next payment date.
4. **Manage or cancel** → cancel → back in My Hub it says "Cancelled. You keep
   Pro until…".
5. With a second account, use card `4000 0000 0000 0002`. It is declined and the
   account stays free.
6. With a third account, buy Pro, then delete the account in My Hub. In Stripe,
   the subscription must show as **Cancelled**.

## Part 5. Before real payments

- [ ] Ask the lawyer whether you also need the media licence and Advertiser Permit.
- [ ] Check whether VAT applies, and say on `/pro` whether the price includes it.
- [ ] A UAE trade licence or freelancer permit. Stripe asks for it, and the owner
      on the licence has to be the owner on the Stripe account.
- [ ] Ask Stripe support, in writing, whether they accept the site. Their
      [banned list](https://stripe.com/legal/restricted-businesses) includes
      "funded prop trading". We only list those firms and don't sell accounts, but
      a reviewer could see it differently.
- [ ] Fill in the business name, licence, address a support email and a phone number in
      `src/lib/business.ts`, exactly as on the licence.
- [ ] Agree what Pro includes in `src/lib/pro/plan.ts` and set
      `PRO_BENEFITS_FINAL` to `true`.
- [ ] Check `REFUND_DAYS` in the same file is a promise you're happy to keep.
- [ ] Have a lawyer read `/terms`, `/refunds` and `/privacy`.
- [ ] In Stripe: turn on two-step sign-in, set the **statement descriptor**
      (`TOLATRADE`, the name on people's bank statements), and turn on emails for
      successful payments and refunds.

The site won't take real payments while the business name, licence, address, final
benefits or the webhook secret is missing.

## Part 6. Switch on real payments

1. In Stripe's live mode, repeat Part 2 (product, price, key, customer portal, failed payments).
2. **Developers → Webhooks → Add endpoint**:
   - Address: `https://www.tolatrade.com/api/stripe/webhook` (use the site's real
     address, the one that doesn't redirect).
   - Events: `checkout.session.completed`, `customer.subscription.created`,
     `customer.subscription.updated`, `customer.subscription.deleted`.
   - Copy the **signing secret** (`whsec_…`).
3. In Vercel, add all four values from `env.example` for **Production** only,
   with the live key, live price and the signing secret. Redeploy.
4. Buy Pro yourself with a real card, check My Hub, then refund it.

## Day to day

- **Never remove the live Stripe key while anyone is subscribed.** Their plans
  would keep charging, but the site could no longer cancel them. To pause new
  sales, remove only `STRIPE_PRO_PRICE_ID` in Vercel and redeploy.
- **Refund someone:** Stripe → the payment → **Refund**, then cancel their
  subscription **immediately**. Refunding alone doesn't end Pro.
- **Raising the price or removing a benefit:** email everyone on Pro before their
  next payment. The terms promise it, and nothing sends it automatically.
- **Someone was charged twice:** the site ends the second subscription by itself,
  but you have to refund that payment in Stripe.
- **Someone asks for their data to be erased:** after they delete their account,
  also delete the customer in Stripe.
- **Someone paid but isn't Pro:** Stripe → Developers → Webhooks → look for
  failed messages and choose **Resend**.
- **A key leaked:** replace it straight away in Stripe or Supabase, then update
  Vercel and redeploy.
