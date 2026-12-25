import type { Metadata } from "next";
import Link from "next/link";
import BrokerMatcher from "@/components/BrokerMatcher";
import PageIntro from "@/components/PageIntro";
import { brokers } from "@/lib/brokers";

export const metadata: Metadata = {
  title: "Find my broker",
  description:
    "Answer a few questions and see which listed brokers fit. Missing facts are shown as not enough data.",
};

export default function FindMyBrokerPage() {
  return (
    <>
      <PageIntro
        eyebrow="Brokers"
        title="Find my broker"
        lede="Five questions. A missing fact is shown as not enough data rather than a yes or a no."
        back={{ href: "/brokers", label: "All brokers" }}
      />
      <BrokerMatcher brokers={brokers} />
      <p className="mt-8 max-w-3xl text-sm leading-6 text-muted">
        This page is not financial advice. VT Markets and PU Prime are listed first because we have affiliate links with
        them and may earn a commission if you sign up, at no extra cost to you. The order is not a score of trading
        results. See the{" "}
        <Link href="/disclaimer" className="underline hover:text-foreground">
          full disclaimer
        </Link>
        .
      </p>
    </>
  );
}
