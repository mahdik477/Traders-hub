import type { Metadata } from "next";
import Link from "next/link";
import PageIntro from "@/components/PageIntro";
import { brokers } from "@/lib/brokers";
import { LOW_GOLD_COST_USD } from "@/lib/broker-types";

export const metadata: Metadata = {
  title: "Broker cost calculator",
  description:
    "Published cost of one EUR/USD lot, the published gold spread, and any published US-share commission. Missing numbers stay blank.",
};

export default function BrokerCostPage() {
  const eurusd = brokers
    .filter((broker) => broker.allInEurusd != null)
    .sort((a, b) => a.name.localeCompare(b.name));
  const gold = brokers
    .filter((broker) => broker.goldSpread != null)
    .sort((a, b) => a.name.localeCompare(b.name));
  const stocks = brokers
    .filter((broker) => broker.stockCommission)
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <PageIntro
        eyebrow="Brokers"
        title="What a trade costs"
        lede="Only numbers a broker published. If the spread or the commission is missing, the all-in figure is left blank."
        back={{ href: "/brokers", label: "All brokers" }}
      />
      <p className="mt-4 max-w-2xl text-sm leading-6 text-muted">
        One EUR/USD standard lot, round trip, is the published spread in pips times $10, plus the published per-side
        commission counted twice. A &ldquo;from&rdquo; spread is the broker&apos;s minimum, not a typical cost. Low
        cost on gold would mean a published all-in cost under {LOW_GOLD_COST_USD} US dollars per standard lot. We do not show
        that tag unless the page states the cost per lot, which these listings do not yet do.{" "}
        <Link href="/brokers/find-my-broker" className="underline underline-offset-2 hover:text-foreground">
          Find my broker
        </Link>
        .
      </p>

      <CostTable
        title="1 standard lot of EUR/USD, round trip"
        empty="No broker has both a published EUR/USD spread and a published commission."
        rows={eurusd.map((broker) => ({
          id: broker.id,
          name: broker.name,
          value: `$${broker.allInEurusd!.toLocaleString("en-US")}`,
          note: broker.eurusdSpreadPips
            ? `${broker.eurusdSpreadPips.kind === "from" ? "From" : "Typical"} ${broker.eurusdSpreadPips.value} pips, commission $${broker.commissionPerLotSideUsd} per side`
            : "",
        }))}
      />
      <CostTable
        title="Published gold spread"
        empty="No gold spread was published as a number we could store."
        rows={gold.map((broker) => ({
          id: broker.id,
          name: broker.name,
          value: `${broker.goldSpread!.kind === "from" ? "From" : "Typical"} ${broker.goldSpread!.value} ${broker.goldSpread!.unit}`,
          note: "The page did not say this is the cost of one standard lot, so it is not turned into an all-in figure.",
        }))}
      />
      <CostTable
        title="Published US share commission"
        empty="No stock-commission line was published. A $500 purchase is not estimated from a missing number."
        rows={stocks.map((broker) => ({
          id: broker.id,
          name: broker.name,
          value: broker.stockCommission!,
          note: "This is the broker's published line, not a calculated cost for $500 of stock.",
        }))}
      />
      <p className="mt-8 text-sm leading-6 text-muted">This page is not financial advice.</p>
    </>
  );
}

function CostTable({
  title,
  empty,
  rows,
}: {
  title: string;
  empty: string;
  rows: { id: string; name: string; value: string; note: string }[];
}) {
  return (
    <section className="mt-10">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      {rows.length === 0 ? (
        <p className="meta mt-2">{empty}</p>
      ) : (
        <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
          {rows.map((row) => (
            <li key={row.id} className="px-4 py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link href={`/brokers/${row.id}`} className="font-medium text-foreground hover:text-accent">
                  {row.name}
                </Link>
                <span className="font-mono text-sm text-foreground">{row.value}</span>
              </div>
              {row.note ? <p className="mt-1 text-sm leading-6 text-muted">{row.note}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
