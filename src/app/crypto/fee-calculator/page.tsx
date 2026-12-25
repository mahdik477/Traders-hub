import type { Metadata } from "next";
import Link from "next/link";
import PageIntro from "@/components/PageIntro";
import { brokers } from "@/lib/brokers";
import { takerFeeOn } from "@/lib/crypto-exchange";

export const metadata: Metadata = {
  title: "Crypto fee calculator",
  description: "What a published trading fee adds to a 500 US dollar buy. Deposit fees and spreads stay blank when they were not published.",
};

const AMOUNT = 500;

export default function CryptoFeePage() {
  const rows = brokers
    .filter((broker) => broker.category === "crypto")
    .map((broker) => ({
      broker,
      fee: takerFeeOn(AMOUNT, broker.spotTakerFee),
    }))
    .sort((a, b) => a.broker.name.localeCompare(b.broker.name));

  return (
    <>
      <PageIntro
        eyebrow="Crypto"
        title="What a $500 buy costs"
        lede="The trading fee only, and only when the exchange published a taker percent. Deposit fees and spreads are not added unless they were published. They were not, on these listings."
        back={{ href: "/crypto", label: "Crypto" }}
      />
      <ul className="mt-8 divide-y divide-border rounded-lg border border-border">
        {rows.map(({ broker, fee }) => (
          <li key={broker.id} className="px-4 py-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Link href={`/brokers/${broker.id}`} className="font-medium text-foreground hover:text-accent">{broker.name}</Link>
              <span className="font-mono text-sm">{fee == null ? "Not published" : `$${fee.toFixed(2)} trading fee`}</span>
            </div>
            <p className="mt-1 text-sm leading-6 text-muted">
              {broker.spotTakerFee ? `Taker fee on the listing: ${broker.spotTakerFee}. ` : "No taker fee on the listing. "}
              Deposit fee: not published. Spread: not published.
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm leading-6 text-muted">This page is not financial advice.</p>
    </>
  );
}
