import type { Metadata } from "next";
import Link from "next/link";
import BrokerMatcher from "@/components/BrokerMatcher";
import PageIntro from "@/components/PageIntro";
import { brokers } from "@/lib/brokers";

export const metadata: Metadata = {
  title: "Find my broker",
  description:
    "Answer a few questions and see which listed brokers fit, in alphabetical order. Missing facts are shown as not enough data.",
};

export default function FindMyBrokerPage() {
  return (
    <>
      <PageIntro
        eyebrow="Brokers"
        title="Find my broker"
        lede="Five questions. The list is alphabetical, and a missing fact is shown as not enough data rather than a yes or a no."
        back={{ href: "/brokers", label: "All brokers" }}
      />
      <p className="mt-4 text-sm text-muted">
        <Link href="/brokers/cost-calculator" className="underline underline-offset-2 hover:text-foreground">
          Cost calculator
        </Link>
      </p>
      <BrokerMatcher brokers={brokers} />
      <p className="mt-8 text-sm leading-6 text-muted">This page is not financial advice.</p>
    </>
  );
}
