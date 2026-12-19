import type { Metadata } from "next";
import Link from "next/link";
import PageIntro from "@/components/PageIntro";
import { SITE_NAME } from "@/lib/sections";
import { BUSINESS, placeholder } from "@/lib/business";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `The rules for using ${SITE_NAME}.`,
};

// DRAFT wording, written for a lawyer to review. Do not merge to main until
// the business details in src/lib/business.ts are confirmed and a UAE lawyer
// has approved this page. The refund section must be settled before any
// paid feature or Stripe application.
const LAST_UPDATED = "[Date to be added]";

/** Refund terms for paid features. Null until the founders decide them. */
const REFUND_POLICY: string | null = null;

export default function TermsPage() {
  const operator = placeholder(BUSINESS.legalName, "Business name");
  return (
    <div className="max-w-3xl">
      <PageIntro eyebrow="Legal" title={<>Terms of Use</>} />
      <p className="meta mt-3">Last updated: {LAST_UPDATED}</p>
      <div className="mt-8 space-y-8 text-muted">
        <section>
          <h2 className="section-title text-foreground">1. Who we are and what these terms cover</h2>
          <p className="mt-2">
            {SITE_NAME} is operated by {operator} ({placeholder(BUSINESS.licensingAuthority, "licensing authority")},
            licence no. {placeholder(BUSINESS.licenceNumber, "licence number")}). These terms apply whenever you use
            the site, with or without an account. By using the site you agree to them. If you don&apos;t agree,
            please don&apos;t use it.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">2. Information, not advice</h2>
          <p className="mt-2">
            Everything on {SITE_NAME} is general information to help you find and compare providers. It is not
            financial, investment, trading, tax or legal advice, and it is not a recommendation to buy, sell or use any
            product or service. We are not a broker, a prop firm, a signal provider or a financial adviser. Trading
            carries a high risk of losing money. Read the{" "}
            <Link href="/disclaimer" className="text-accent underline">
              disclaimer
            </Link>{" "}
            for more.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">3. Listings and accuracy</h2>
          <p className="mt-2">
            Listings show what each provider publishes on its own pages, on the date shown with the listing. Prices,
            rules and promo codes change often and can end without notice. We try to keep things current but we
            can&apos;t promise that every detail is complete, correct or up to date. Always check the provider&apos;s
            own website before you pay for anything. We don&apos;t verify or score anyone&apos;s trading results.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">4. Third-party sites and affiliate links</h2>
          <p className="mt-2">
            The site links to providers we don&apos;t own or control. When you follow a link, your dealings are with
            that provider under its own terms, and we aren&apos;t responsible for its products, services, conduct or
            payouts. Some links are affiliate links: we may earn a commission if you sign up or buy through them, at no
            extra cost to you. Sponsored listings are always labelled.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">5. Your account</h2>
          <p className="mt-2">
            Accounts are only for people aged 18 or over. Keep your sign-in details to yourself; you are responsible
            for what happens under your account. You can delete your account at any time from My Hub. We may suspend
            or close an account that breaks these terms. How we handle your data is explained in the{" "}
            <Link href="/privacy" className="text-accent underline">
              privacy policy
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">6. Paid features</h2>
          <p className="mt-2">
            Some educational content and tools may become paid in future. If they do, the price, what is included and
            how billing works will be shown before you pay. Paid features are educational only and never include
            trading signals, managed accounts or any promise of results.
          </p>
          <p className="mt-2">Refunds: {REFUND_POLICY ?? "[Refund policy to be added]"}</p>
        </section>

        <section>
          <h2 className="section-title text-foreground">7. Acceptable use</h2>
          <p className="mt-2">Please don&apos;t:</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-subtle">
            <li>copy or scrape the site&apos;s content or data in bulk, or republish it as your own;</li>
            <li>try to break, overload or get around the security of the site or anyone&apos;s account;</li>
            <li>use the site for anything unlawful, or to mislead or harm other people.</li>
          </ul>
        </section>

        <section>
          <h2 className="section-title text-foreground">8. Our content</h2>
          <p className="mt-2">
            The site&apos;s design, text, lessons, strategy write-ups, simulators and quizzes belong to us. You can use
            them for your own personal learning. Provider names and logos belong to their owners, and showing them
            doesn&apos;t mean those providers endorse us.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">9. Limits on our responsibility</h2>
          <p className="mt-2">
            The site is provided &quot;as is&quot;. As far as the law allows, we are not liable for any trading losses,
            fees, missed payouts or other loss that comes from using the site, relying on its information, or dealing
            with a provider you found here. Nothing in these terms limits any right you have that cannot be limited by
            law.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">10. Changes</h2>
          <p className="mt-2">
            We may update these terms. When we do, we&apos;ll change the date at the top of this page. Using the site
            after a change means you accept the updated terms.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">11. Governing law</h2>
          <p className="mt-2">
            These terms are governed by the laws of the United Arab Emirates as applied in the Emirate of{" "}
            {placeholder(BUSINESS.emirate, "Emirate")}, and its courts deal with any dispute.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">12. Contact</h2>
          <p className="mt-2">
            Questions about these terms:{" "}
            {BUSINESS.contactEmail ? (
              <a href={`mailto:${BUSINESS.contactEmail}`} className="text-accent hover:underline">
                {BUSINESS.contactEmail}
              </a>
            ) : (
              placeholder(null, "Contact email")
            )}
            , or see the{" "}
            <Link href="/contact" className="text-accent underline">
              contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
