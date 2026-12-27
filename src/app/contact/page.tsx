import type { Metadata } from "next";
import Link from "next/link";
import BusinessDetails from "@/components/BusinessDetails";
import PageIntro from "@/components/PageIntro";
import { PRO_NAME } from "@/lib/pro/plan";
import { SITE_NAME } from "@/lib/sections";

export const metadata: Metadata = {
  title: "Contact",
  description: `How to reach ${SITE_NAME} about your account, a payment or a listing.`,
};

export default function ContactPage() {
  return (
    <div className="max-w-3xl">
      <PageIntro title={<>Contact</>} lede={<>Email us about your account, a payment or anything on the site.</>} />
      <div className="mt-8">
        <BusinessDetails />
      </div>
      <div className="mt-8 space-y-3 text-muted">
        <p>
          To cancel {PRO_NAME} or change your card, open{" "}
          <Link href="/my-hub" className="text-accent underline">
            My Hub
          </Link>
          . To ask for your money back, see{" "}
          <Link href="/refunds" className="text-accent underline">
            Refunds and cancelling
          </Link>
          .
        </p>
        <p>Never email us your card number or password. We will never ask for them.</p>
      </div>
    </div>
  );
}
