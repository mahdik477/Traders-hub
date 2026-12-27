import type { Metadata } from "next";
import Link from "next/link";
import BusinessDetails from "@/components/BusinessDetails";
import PageIntro from "@/components/PageIntro";
import { PRO_NAME, REFUND_DAYS } from "@/lib/pro/plan";
import { SITE_NAME } from "@/lib/sections";

export const metadata: Metadata = {
  title: "Terms",
  description: `The terms for using ${SITE_NAME} and buying ${PRO_NAME}.`,
};

// Not yet reviewed by a lawyer (same for /privacy, /disclaimer and /refunds).
// Still to settle with one: which country's law applies, and limits on
// liability. Both are left out on purpose rather than guessed.
export default function TermsPage() {
  return (
    <div className="max-w-3xl">
      <PageIntro title={<>Terms</>} />
      <p className="meta mt-3">Last updated: 27 December 2026.</p>
      <div className="mt-8 space-y-8 text-muted">
        <section>
          <h2 className="section-title text-foreground">Who we are</h2>
          <p className="mt-2 mb-4">
            These terms are between you and the people who run {SITE_NAME}. By using the site or buying {PRO_NAME}, you
            agree to them.
          </p>
          <BusinessDetails />
        </section>
        <section>
          <h2 className="section-title text-foreground">What the site is</h2>
          <p className="mt-2">
            {SITE_NAME} helps you find and compare trading products. It is for information and education only. We are not
            a broker, a signal provider or a financial adviser, and nothing here is financial advice. We don&apos;t verify
            anyone&apos;s trading results. The{" "}
            <Link href="/disclaimer" className="text-accent underline">
              full disclaimer
            </Link>{" "}
            is part of these terms.
          </p>
        </section>
        <section>
          <h2 className="section-title text-foreground">Your account</h2>
          <p className="mt-2">
            You must be 18 or over to have an account. Keep your sign-in details to yourself, and don&apos;t share or sell
            your account. Our{" "}
            <Link href="/privacy" className="text-accent underline">
              privacy policy
            </Link>{" "}
            explains what we store.
          </p>
        </section>
        <section>
          <h2 className="section-title text-foreground">{PRO_NAME}</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              What it includes and what it costs are on the{" "}
              <Link href="/pro" className="text-accent underline">
                {PRO_NAME} page
              </Link>
              . The price and currency are shown again before you pay.
            </li>
            <li>
              It is a subscription. It renews automatically, and your payment method is charged at the start of each
              period, until you cancel.
            </li>
            <li>
              You can cancel at any time in My Hub. You keep {PRO_NAME} until the end of the time you&apos;ve paid for.
            </li>
            <li>
              You can have your first payment back in full within {REFUND_DAYS} days. The{" "}
              <Link href="/refunds" className="text-accent underline">
                refund policy
              </Link>{" "}
              has the details.
            </li>
            <li>If a renewal payment fails, we try again. If it keeps failing, {PRO_NAME} ends.</li>
            <li>
              If we raise the price, or remove something important from {PRO_NAME}, we&apos;ll email you before your next
              payment so you can cancel first.
            </li>
            <li>Stripe processes the payments. We never see or store your full card number.</li>
          </ul>
        </section>
        <section>
          <h2 className="section-title text-foreground">Fair use</h2>
          <p className="mt-2">
            Don&apos;t copy the site in bulk, try to break it or get into other people&apos;s accounts, or use it for
            anything illegal. If you do, we may close your account. If we close it for any other reason, we&apos;ll refund
            the part of {PRO_NAME} you haven&apos;t used.
          </p>
        </section>
        <section>
          <h2 className="section-title text-foreground">Other companies</h2>
          <p className="mt-2">
            We link to firms, brokers, courses and tools that we don&apos;t run. Some links earn us a commission. What you
            buy from them is between you and them, under their own terms.
          </p>
        </section>
        <section>
          <h2 className="section-title text-foreground">Changes</h2>
          <p className="mt-2">
            We may update these terms, and we&apos;ll change the date at the top when we do. If a change affects a plan
            you&apos;re already paying for, we&apos;ll email you first. Nothing here takes away rights the law gives you.
          </p>
        </section>
      </div>
    </div>
  );
}
