import type { Metadata } from "next";
import BrokerMatcher from "@/components/BrokerMatcher";
import PageIntro from "@/components/PageIntro";
import { brokers } from "@/lib/brokers";

export const metadata: Metadata = {
  title: "Find my broker",
  description:
    "Answer a few questions and see which listed brokers fit. VT Markets and PU Prime are shown first, and we may earn a commission from them. Missing facts are shown as not enough data.",
};

export default function FindMyBrokerPage() {
  return (
    <>
      <PageIntro
        eyebrow="Brokers"
        title="Find my broker"
        lede="Five questions. VT Markets and PU Prime are shown first (we may earn a commission from them). The rest are alphabetical, and a missing fact is shown as not enough data rather than a yes or a no."
        back={{ href: "/brokers", label: "All brokers" }}
      />
      <BrokerMatcher brokers={brokers} />
      <p className="mt-8 text-sm leading-6 text-muted">This page is not financial advice.</p>
    </>
  );
}
