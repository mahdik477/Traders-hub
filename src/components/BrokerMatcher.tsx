"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import BrokerCard from "@/components/BrokerListCard";
import Picker from "@/components/Picker";
import {
  EMPTY_BROKER_ANSWERS,
  brokerAnswersFromQuery,
  matchBrokers,
  type BrokerAnswers,
  type BrokerMatch,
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
    <div className="mt-8">
      <form className="grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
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
        VT Markets and PU Prime are shown first because we have affiliate links with them and may earn a commission if
        you sign up. It costs you nothing extra, and it is not a score of trading results. They also appear when they
        match most of your answers but not all; any answer they miss is listed on the card. Every other broker is
        alphabetical and is left out when a published fact says it does not fit. If a page did not say, the broker is
        listed under &ldquo;Not enough data&rdquo; instead of being treated as a match. The $100 test is used only
        when the minimum is published in US dollars, or is zero.
      </p>
      {show && (
        <div className="max-w-none">
          <ResultList
            title="Suggested for you"
            rows={result.suggested}
            empty="Neither VT Markets nor PU Prime fits these answers."
          />
          <ResultList title="Other brokers that fit" rows={result.fits} empty="No other broker has a published yes for every answer." />
          <ResultList
            title="Not enough data to check"
            rows={result.unknown}
            empty="Every broker with a clear answer is in the lists above, or none of the questions needed extra data."
          />
        </div>
      )}
    </div>
  );
}

function ResultList({ title, rows, empty }: { title: string; rows: BrokerMatch[]; empty: string }) {
  return (
    <section className="mt-10">
      <h2 className="text-base font-semibold text-foreground">
        {title} <span className="font-normal text-muted">({rows.length})</span>
      </h2>
      {rows.length === 0 ? (
        <p className="meta mt-2">{empty}</p>
      ) : (
        <ul className="listing-grid mt-4">
          {rows.map((row, index) => (
            <BrokerCard key={row.broker.id} broker={row.broker} index={index}>
              <FitLines row={row} />
            </BrokerCard>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Why a broker is in the list, one line per answer. */
function FitLines({ row }: { row: BrokerMatch }) {
  if (row.lines.length === 0) return null;
  return (
    <div className="mt-4 border-t border-border pt-3">
      {row.partial && (
        <p className="mb-2 text-xs font-semibold text-warning">Matches most of your answers, not all of them.</p>
      )}
      <ul className="space-y-1">
        {row.lines.map((line) => (
          <li key={line.text} className={`text-xs leading-5 ${line.state === "no" ? "text-warning" : "text-muted"}`}>
            <span aria-hidden="true" className="mr-1.5 font-semibold">
              {line.state === "yes" ? "✓" : line.state === "no" ? "✕" : "?"}
            </span>
            {line.state === "unknown" ? "Not enough data to check. " : line.state === "no" ? "Does not match: " : ""}
            {line.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
