import type { Metadata } from "next";
import Link from "next/link";
import PageIntro from "@/components/PageIntro";
import { SITE_NAME } from "@/lib/sections";
import { BUSINESS, placeholder } from "@/lib/business";

// DRAFT: do not merge to main until the business details in
// src/lib/business.ts are confirmed and a UAE lawyer has approved the wording.

export const metadata: Metadata = {
  title: "About",
  description: `Who runs ${SITE_NAME}, what it is for, and how it makes money.`,
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl">
      <PageIntro eyebrow="About" title={<>About {SITE_NAME}</>} />
      <div className="mt-8 space-y-8 text-muted">
        <section>
          <h2 className="section-title text-foreground">What this site is</h2>
          <p className="mt-2">
            {SITE_NAME} helps people who are new to trading find and compare what is out there: prop firms, courses,
            brokers, tools, signal groups and trading strategies, in one place and in plain English. We collect the
            prices and rules each provider publishes so you can compare them side by side before you spend anything.
          </p>
        </section>
        <section>
          <h2 className="section-title text-foreground">What it is not</h2>
          <p className="mt-2">
            We are not a broker, a prop firm, a signal provider or a financial adviser. We don&apos;t hold anyone&apos;s
            money, we don&apos;t place trades, and nothing on the site is advice to buy or use anything. We don&apos;t
            check or score anyone&apos;s trading results.
          </p>
        </section>
        <section>
          <h2 className="section-title text-foreground">Who runs it</h2>
          <p className="mt-2">
            {SITE_NAME} is built by a small founding team based in the United Arab Emirates. It is operated by{" "}
            <span className="text-foreground">{placeholder(BUSINESS.legalName, "Business name")}</span>, licensed by{" "}
            {placeholder(BUSINESS.licensingAuthority, "licensing authority")} (licence no.{" "}
            {placeholder(BUSINESS.licenceNumber, "licence number")}).
          </p>
        </section>
        <section>
          <h2 className="section-title text-foreground">How we make money</h2>
          <p className="mt-2">
            Some links on the site are affiliate links: if you sign up or buy through them, the provider may pay us a
            commission. It doesn&apos;t change the price you pay. Some listings may be sponsored, and those are always
            labelled. The details are in the{" "}
            <Link href="/disclaimer" className="text-accent underline">
              disclaimer
            </Link>
            .
          </p>
        </section>
        <section>
          <h2 className="section-title text-foreground">Get in touch</h2>
          <p className="mt-2">
            Spotted a wrong price, or want a listing added or removed? See the{" "}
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
