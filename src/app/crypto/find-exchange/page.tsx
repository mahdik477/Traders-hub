import type { Metadata } from "next";
import ExchangeMatcher from "@/components/ExchangeMatcher";
import PageIntro from "@/components/PageIntro";
import { brokers } from "@/lib/brokers";

export const metadata: Metadata = {
  title: "Find an exchange",
  description: "Filter the crypto exchanges in the directory. Missing facts are shown as not enough data.",
};

export default function FindExchangePage() {
  return (
    <>
      <PageIntro
        eyebrow="Crypto"
        title="Find an exchange"
        lede="Questions use only the crypto exchanges already in the broker directory. A blank answer is not treated as a yes."
        back={{ href: "/crypto", label: "Crypto" }}
      />
      <ExchangeMatcher brokers={brokers} />
      <p className="mt-8 text-sm leading-6 text-muted">This page is not financial advice.</p>
    </>
  );
}
