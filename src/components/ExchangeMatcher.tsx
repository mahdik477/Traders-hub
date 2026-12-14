"use client";

import Link from "next/link";
import { useState } from "react";
import Picker from "@/components/Picker";
import FilterPanel from "@/components/FilterPanel";
import { EMPTY_EXCHANGE_ANSWERS, matchExchanges, type ExchangeAnswers } from "@/lib/crypto-exchange";
import type { BrokerView } from "@/lib/broker-types";

export default function ExchangeMatcher({ brokers }: { brokers: BrokerView[] }) {
  const [answers, setAnswers] = useState<ExchangeAnswers>(EMPTY_EXCHANGE_ANSWERS);
  const [show, setShow] = useState(false);
  const result = matchExchanges(brokers, answers);

  return (
    <div className="mt-8 max-w-3xl">
      <FilterPanel activeCount={Object.values(answers).filter(Boolean).length}>
      <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
        <Picker label="Where do you live?" value={answers.country} onChange={(value) => setAnswers({ ...answers, country: value as ExchangeAnswers["country"] })} searchable={false} options={[{ value: "", label: "Skip" }, { value: "AE", label: "United Arab Emirates" }, { value: "other", label: "Somewhere else" }]} />
        <Picker label="Do you need AED deposits?" value={answers.aed} onChange={(value) => setAnswers({ ...answers, aed: value as ExchangeAnswers["aed"] })} searchable={false} options={[{ value: "", label: "Skip" }, { value: "yes", label: "Yes" }, { value: "no", label: "No" }]} />
        <Picker label="How do you want to use it?" value={answers.style} onChange={(value) => setAnswers({ ...answers, style: value as ExchangeAnswers["style"] })} searchable={false} options={[{ value: "", label: "Skip" }, { value: "hold", label: "Buy and hold" }, { value: "active", label: "Active trading" }, { value: "futures", label: "Futures" }]} />
        <Picker label="Card or bank?" value={answers.method} onChange={(value) => setAnswers({ ...answers, method: value as ExchangeAnswers["method"] })} searchable={false} options={[{ value: "", label: "Skip" }, { value: "card", label: "Card" }, { value: "bank", label: "Bank transfer" }]} />
        <Picker label="A beginner-friendly app?" value={answers.app} onChange={(value) => setAnswers({ ...answers, app: value as ExchangeAnswers["app"] })} searchable={false} options={[{ value: "", label: "Skip" }, { value: "yes", label: "Yes, I want an app" }, { value: "no", label: "No preference" }]} />
      </form>
      </FilterPanel>
      <button type="button" onClick={() => setShow(true)} className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-gold-fill px-4 text-sm font-semibold text-gold-ink">
        Show exchanges
      </button>
      <p className="meta mt-4 max-w-2xl">
        Alphabetical inside each group. If you live in the UAE, exchanges that name a VARA, DFSA, ADGM or SCA licence are listed first, and the reason is the licence name. That is not a score.
      </p>
      {show && (
        <>
          <MatchList title="Exchanges that fit" rows={result.fits} />
          <MatchList title="Not enough data to check" rows={result.unknown} />
        </>
      )}
    </div>
  );
}

function MatchList({ title, rows }: { title: string; rows: ReturnType<typeof matchExchanges>["fits"] }) {
  return (
    <section className="mt-8">
      <h2 className="text-base font-semibold text-foreground">{title} <span className="font-normal text-muted">({rows.length})</span></h2>
      {rows.length === 0 ? <p className="meta mt-2">None in this group.</p> : (
        <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
          {rows.map((row) => (
            <li key={row.broker.id} className="px-4 py-3">
              <Link href={`/brokers/${row.broker.id}`} className="font-medium text-foreground hover:text-accent">{row.broker.name}</Link>
              {row.licenceReason && <p className="mt-1 text-sm leading-6 text-foreground">{row.licenceReason}</p>}
              <ul className="mt-1">
                {row.lines.map((line) => (
                  <li key={line.text} className="text-sm leading-6 text-muted">{line.state === "unknown" ? "Not enough data to check. " : ""}{line.text}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
