"use client";

import Link from "next/link";
import { useCurrency } from "@/components/CurrencyProvider";
import { shownDeposit, type BrokerView } from "@/lib/broker-types";

export default function BrokerCompareTable({ brokers }: { brokers: BrokerView[] }) {
  const { format, code } = useCurrency();
  const share = `/brokers/compare?ids=${brokers.map((broker) => broker.id).join(",")}`;

  return (
    <div className="mt-8">
      <p className="meta">
        Shareable link: <span className="text-foreground">{share}</span>. EUR/USD cost is converted into {code} with
        the site currency rates when those rates include US dollars. If they do not, the figure stays in US dollars.
      </p>
      <div className="mt-4 overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-3 text-xs text-muted">Field</th>
              {brokers.map((broker) => (
                <th key={broker.id} className="px-4 py-3 font-semibold text-foreground">
                  <Link href={`/brokers/${broker.id}`} className="hover:underline">
                    {broker.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <Row label="Min. deposit" values={brokers.map((b) => (b.minDeposit == null && !b.depositLabel ? "Not published" : shownDeposit(b)))} />
            <Row
              label="EUR/USD round trip"
              values={brokers.map((b) => (b.allInEurusd == null ? "Not published" : format(b.allInEurusd, "USD")))}
            />
            <Row
              label="Regulators"
              values={brokers.map((b) => (b.regulators.length ? b.regulators.map((r) => r.regulator).join(", ") : "Not published"))}
            />
            <Row
              label="Platforms"
              values={brokers.map((b) => (b.platforms.length ? b.platforms.join(", ") : "Not published"))}
            />
            <Row
              label="Islamic account"
              values={brokers.map((b) => (b.islamicAccount == null ? "Not published" : b.islamicAccount ? "Yes" : "No"))}
            />
            <Row
              label="AED"
              values={brokers.map((b) => (b.aedAvailable == null && !b.baseCurrencies.includes("AED") ? "Not published" : b.aedAvailable || b.baseCurrencies.includes("AED") ? "Listed" : "Not listed as available"))}
            />
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Row({ label, values }: { label: string; values: string[] }) {
  return (
    <tr>
      <th className="px-4 py-3 text-left text-xs font-semibold text-muted">{label}</th>
      {values.map((value, index) => (
        <td key={index} className="px-4 py-3 align-top text-foreground">
          {value}
        </td>
      ))}
    </tr>
  );
}
