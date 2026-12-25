import type { Metadata } from "next";
import Link from "next/link";
import PageIntro from "@/components/PageIntro";
import { SITE_NAME } from "@/lib/sections";

export const metadata: Metadata = {
  title: "About",
  description: `Who runs ${SITE_NAME}, what the site does and how it makes money.`,
};

// Already public on /privacy. Swap it here if the team sets up a general inbox.
const CONTACT_EMAIL = "privacy@tolatrade.com";

const link = "text-accent underline underline-offset-4";

export default function AboutPage() {
  return (
    <div className="max-w-2xl">
      <PageIntro
        title={`About ${SITE_NAME}`}
        lede="We are a small team of three in the UAE. We built this site so beginners can compare trading products in one place."
      />
      <div className="mt-10 space-y-10 leading-relaxed text-muted">
        <section aria-labelledby="about-do">
          <h2 id="about-do" className="section-title text-foreground">
            What we do
          </h2>
          <p className="mt-3">
            We read each company&apos;s own website and write down its prices, rules and promo codes in the same format,
            so you can put them side by side. Prop firm pages show the date we last checked them. If a company
            doesn&apos;t publish something, we leave it blank.
          </p>
          <p className="mt-3">
            We also write free{" "}
            <Link href="/learn" className={link}>
              beginner lessons
            </Link>{" "}
            and explain common{" "}
            <Link href="/strategies" className={link}>
              trading strategies
            </Link>
            .
          </p>
        </section>

        <section aria-labelledby="about-not">
          <h2 id="about-not" className="section-title text-foreground">
            What we don&apos;t do
          </h2>
          <p className="mt-3">
            We are not a broker, a signal provider or a financial adviser. We don&apos;t hold your money, place trades or
            check anyone&apos;s trading results. Prices and rules change, so confirm them on the company&apos;s own site
            before you pay.
          </p>
        </section>

        <section aria-labelledby="about-money">
          <h2 id="about-money" className="section-title text-foreground">
            How we make money
          </h2>
          <p className="mt-3">
            Some links are affiliate links. If you sign up through one, that company may pay us a commission, at no extra
            cost to you. In most sections, partners are marked &ldquo;Recommended&rdquo; and listed first. That does
            not mean their results are better. Every tool on the Tools page uses an affiliate link.
          </p>
        </section>

        <section aria-labelledby="about-contact">
          <h2 id="about-contact" className="section-title text-foreground">
            Contact us
          </h2>
          <p className="mt-3">
            Found a wrong price, or have a question? Email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
