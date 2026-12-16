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
      {show && (
        <div className="max-w-none">
          <ResultList
            title="Recommended"
            rows={result.recommended}
            empty="No broker matches every answer. Try changing one, or see the solid fits below."
          />
          {result.solid.length > 0 && (
            <ResultList
              title="Solid fit"
              subtitle="Solid fit means conforms to 50% or more of your criteria."
              rows={result.solid}
            />
          )}
        </div>
      )}
    </div>
  );
}

function ResultList({
  title,
  subtitle,
  rows,
  empty,
}: {
  title: string;
  subtitle?: string;
  rows: BrokerMatch[];
  empty?: string;
}) {
  return (
    <section className="mt-10">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      {subtitle && <p className="meta mt-1">{subtitle}</p>}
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
      {!row.fits && (
        <p className="mb-2 text-xs font-semibold text-foreground">
          Matches {row.matched} of {row.answered} of your answers.
        </p>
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
