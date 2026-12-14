"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Picker from "@/components/Picker";
import {
  EMPTY_BROKER_ANSWERS,
  brokerAnswersFromQuery,
  matchBrokers,
  type BrokerAnswers,
  type DepositChoice,
  type PlatformChoice,
  type TradeChoice,
  type YesNo,
} from "@/lib/broker-matcher";
import { COUNTRY_FILTERS } from "@/lib/broker-suits";
import type { BrokerView } from "@/lib/broker-types";

export default function BrokerMatcher({ brokers }: { brokers: BrokerView[] }) {
  return (
    <Suspense fallback={<p className="mt-8 text-sm text-muted">Loading questions…</p>}>
      <Matcher brokers={brokers} />
    </Suspense>
  );
}

function Matcher({ brokers }: { brokers: BrokerView[] }) {
  const params = useSearchParams();
  const [answers, setAnswers] = useState<BrokerAnswers>(() => brokerAnswersFromQuery(params));
  const [show, setShow] = useState(() => Object.values(brokerAnswersFromQuery(params)).some(Boolean));
  const result = matchBrokers(brokers, answers);

  function update(next: BrokerAnswers) {
    setAnswers(next);
    const qs = new URLSearchParams();
    if (next.country) qs.set("country", next.country);
    if (next.trade) qs.set("trade", next.trade);
    if (next.deposit) qs.set("deposit", next.deposit);
    if (next.platform) qs.set("platform", next.platform);
    if (next.islamic) qs.set("islamic", next.islamic);
    const text = qs.toString();
    window.history.replaceState(null, "", text ? `?${text}` : window.location.pathname);
  }

  return (
    <div className="mt-8 max-w-3xl">
      <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
        <Picker
          label="Where do you live?"
          value={answers.country}
          onChange={(value) => update({ ...answers, country: value })}
          options={[{ value: "", label: "Skip" }, ...COUNTRY_FILTERS.map((item) => ({ value: item.code, label: item.label }))]}
          searchable={false}
        />
        <Picker
          label="What do you want to trade?"
          value={answers.trade}
          onChange={(value) => update({ ...answers, trade: value as TradeChoice })}
          options={[
            { value: "", label: "Skip" },
            { value: "forex", label: "Forex or gold" },
            { value: "stocks", label: "Stocks" },
            { value: "crypto", label: "Crypto" },
          ]}
          searchable={false}
        />
        <Picker
          label="How much will you deposit?"
          value={answers.deposit}
          onChange={(value) => update({ ...answers, deposit: value as DepositChoice })}
          options={[
            { value: "", label: "Skip" },
            { value: "under-100", label: "$100 or less" },
            { value: "100-plus", label: "$100 or more" },
          ]}
          searchable={false}
        />
        <Picker
          label="Platform"
          value={answers.platform}
          onChange={(value) => update({ ...answers, platform: value as PlatformChoice })}
          options={[
            { value: "", label: "Skip" },
            { value: "any", label: "Any published platform" },
            { value: "mt5", label: "MetaTrader 5" },
            { value: "tradingview", label: "TradingView" },
          ]}
          searchable={false}
        />
        <Picker
          label="Islamic account"
          value={answers.islamic}
          onChange={(value) => update({ ...answers, islamic: value as YesNo })}
          options={[
            { value: "", label: "Skip" },
            { value: "yes", label: "Yes, I need one" },
            { value: "no", label: "No preference" },
          ]}
          searchable={false}
        />
      </form>
      <button
        type="button"
        onClick={() => setShow(true)}
        className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-gold-fill px-4 text-sm font-semibold text-gold-ink"
      >
        Show brokers
      </button>
      <button
        type="button"
        onClick={() => {
          update(EMPTY_BROKER_ANSWERS);
          setShow(false);
        }}
        className="ml-3 inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-2"
      >
        Clear
      </button>
      <p className="meta mt-4 max-w-2xl">
        Results are alphabetical. A broker is left out only when a published fact says it does not fit. If the page
        did not say, it is listed under &ldquo;Not enough data&rdquo; instead of being treated as a match. The $100
        test is used only when the minimum is published in US dollars, or is zero.
      </p>
      {show && (
        <>
          <ResultList title="Brokers that fit" rows={result.fits} empty="No broker has a published yes for every answer." />
          <ResultList
            title="Not enough data to check"
            rows={result.unknown}
            empty="Every broker with a clear answer is in the list above, or none of the questions needed extra data."
          />
        </>
      )}
    </div>
  );
}

function ResultList({
  title,
  rows,
  empty,
}: {
  title: string;
  rows: { broker: BrokerView; lines: { text: string; state: "yes" | "unknown" }[] }[];
  empty: string;
}) {
  return (
    <section className="mt-8">
      <h2 className="text-base font-semibold text-foreground">
        {title} <span className="font-normal text-muted">({rows.length})</span>
      </h2>
      {rows.length === 0 ? (
        <p className="meta mt-2">{empty}</p>
      ) : (
        <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
          {rows.map((row) => (
            <li key={row.broker.id} className="px-4 py-3">
              <Link href={`/brokers/${row.broker.id}`} className="font-medium text-foreground hover:text-accent">
                {row.broker.name}
              </Link>
              <ul className="mt-1 space-y-1">
                {row.lines.map((line) => (
                  <li key={line.text} className="text-sm leading-6 text-muted">
                    {line.state === "unknown" ? "Not enough data to check. " : ""}
                    {line.text}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
