import type { Metadata } from "next";
import Link from "next/link";
import PageIntro from "@/components/PageIntro";
import { BUSINESS } from "@/lib/business";
import { PRO_NAME, REFUND_DAYS } from "@/lib/pro/plan";

export const metadata: Metadata = {
  title: "Refunds and cancelling",
  description: `How to cancel ${PRO_NAME} and when you can get your money back.`,
};

// Not yet reviewed by a lawyer. Stripe requires a refund and cancellation
// policy on the site. The refund window is REFUND_DAYS in src/lib/pro/plan.ts.
export default function RefundsPage() {
  const email = (
    <a href={`mailto:${BUSINESS.supportEmail}`} className="text-accent underline">
      {BUSINESS.supportEmail}
    </a>
  );
  return (
    <div className="max-w-3xl">
      <PageIntro title={<>Refunds and cancelling</>} />
      <p className="meta mt-3">Last updated: 27 December 2026.</p>
      <div className="mt-8 space-y-8 text-muted">
        <section>
          <h2 className="section-title text-foreground">Cancelling</h2>
          <p className="mt-2">
            Open{" "}
            <Link href="/my-hub" className="text-accent underline">
              My Hub
            </Link>
            , choose &ldquo;Manage or cancel&rdquo; and follow the steps. You won&apos;t be charged again, and you keep{" "}
            {PRO_NAME} until the end of the time you&apos;ve already paid for. If you can&apos;t get in to your account,
            email {email} and we&apos;ll cancel it for you.
          </p>
          <p className="mt-2">
            Deleting your account also cancels {PRO_NAME}, but straight away, so you lose any time left. You
            can still ask for a refund within {REFUND_DAYS} days of your first payment.
          </p>
        </section>
        <section>
          <h2 className="section-title text-foreground">Refunds</h2>
          <p className="mt-2">
            If you ask within {REFUND_DAYS} days of your first payment, we refund it in full. You don&apos;t have to give
            a reason. {PRO_NAME} ends when the refund is made.
          </p>
          <p className="mt-2">
            After that, and for renewal payments, we don&apos;t normally refund part of a period you&apos;ve already
            started. We do refund you if you were charged by mistake, charged twice, or couldn&apos;t use{" "}
            {PRO_NAME} because of a fault on our side. Nothing here limits any rights the law gives you.
          </p>
        </section>
        <section>
          <h2 className="section-title text-foreground">How to ask</h2>
          <p className="mt-2">
            Email {email} from the address on your account and tell us the date of the payment. Refunds go back to the
            card or payment method you used. Your bank decides how quickly it shows, usually within 5 to 10 business days.
          </p>
        </section>
        <section>
          <h2 className="section-title text-foreground">Delivery</h2>
          <p className="mt-2">
            {PRO_NAME} is a digital service. It is added to your account as soon as your payment goes through, and nothing
            is posted to you.
          </p>
        </section>
        <section>
          <h2 className="section-title text-foreground">Things bought on other sites</h2>
          <p className="mt-2">
            This page covers {PRO_NAME} only. If you bought something from a firm, broker, course or tool we list, that
            company took your payment and its own refund policy applies.
          </p>
        </section>
      </div>
    </div>
  );
}
