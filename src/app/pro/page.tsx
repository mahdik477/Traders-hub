import type { Metadata } from "next";
import Link from "next/link";
import PageIntro from "@/components/PageIntro";
import CardMarks from "@/components/pro/CardMarks";
import ProCheckout from "@/components/pro/ProCheckout";
import { BUSINESS } from "@/lib/business";
import { PRO_BENEFITS, PRO_BENEFITS_FINAL, PRO_NAME, REFUND_DAYS } from "@/lib/pro/plan";
import { LIVE_MODE, getProPrice, isProOpen } from "@/lib/pro/stripe";
import { SITE_NAME } from "@/lib/sections";

export const metadata: Metadata = {
  title: "Pro",
  description: `What ${PRO_NAME} includes, what it costs and how to cancel.`,
};

// The price comes from Stripe, so check it again every five minutes.
export const revalidate = 300;

export default async function ProPage() {
  const price = await getProPrice();
  const onSale = isProOpen() && price !== null;

  return (
    <div className="mx-auto max-w-5xl">
      <PageIntro
        title={<>{PRO_NAME}</>}
        lede={<>A paid upgrade to your free {SITE_NAME} account.</>}
      />

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <section aria-labelledby="included">
          <h2 id="included" className="section-title">
            What you get
          </h2>
          <dl className="mt-4 divide-y divide-border border-y border-border">
            {PRO_BENEFITS.map((b) => (
              <div key={b.title} className="py-5">
                <dt className="text-lg font-semibold text-foreground">{b.title}</dt>
                <dd className="mt-1 text-muted">{b.detail}</dd>
              </div>
            ))}
          </dl>
          {!PRO_BENEFITS_FINAL && (
            <p className="mt-4 text-muted">We&apos;re still deciding what else goes into Pro. The full list will be here before it goes on sale.</p>
          )}

          <h2 className="section-title mt-10">What Pro is not</h2>
          <p className="mt-3 text-muted">
            Pro is not financial advice, trading signals, a funded trading account or an investment, and it doesn&apos;t
            change your chances of making money from trading. We never hold or trade money for you. Trading is risky and
            you can lose money.
          </p>
        </section>

        <div className="lg:sticky lg:top-28">
        <section aria-label="Price" className="kit-panel p-6">
          {price ? (
            <p>
              <span className="figure-lg text-accent">{price.amount}</span>{" "}
              <span className="text-muted">per {price.period}</span>
            </p>
          ) : (
            <p className="text-xl font-semibold text-foreground">Price not set yet</p>
          )}
          <div className="mt-5">
            <ProCheckout onSale={onSale} price={price} />
          </div>
          {onSale && !LIVE_MODE && (
            <p className="mt-3 text-sm text-warning">Test mode: no real money is taken. Use Stripe&apos;s test card numbers.</p>
          )}

          <ul className="mt-6 space-y-3 border-t border-border pt-5 text-sm text-muted">
            <li>Cancel any time in My Hub. You keep Pro until the end of the time you&apos;ve paid for.</li>
            <li>
              Full refund within {REFUND_DAYS} days of your first payment.{" "}
              <Link href="/refunds" className="text-accent underline">
                How refunds work
              </Link>
            </li>
            <li>Pro starts as soon as your payment goes through. Nothing is posted to you.</li>
            <li>
              You pay on Stripe&apos;s secure page. Stripe handles your card under the card industry&apos;s security
              standard (PCI DSS), and {SITE_NAME} never sees your card number.
            </li>
            <li>For people aged 18 or over.</li>
          </ul>
          {onSale && (
            <div className="mt-5">
              <CardMarks />
            </div>
          )}
          <p className="meta mt-5">
            Questions? Email{" "}
            <a href={`mailto:${BUSINESS.supportEmail}`} className="text-accent underline">
              {BUSINESS.supportEmail}
            </a>
          </p>
        </section>
        </div>
      </div>
    </div>
  );
}
