"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import BrokerLogo from "@/components/BrokerLogo";
import OurChoiceBadge from "@/components/OurChoiceBadge";
import SaveButton from "@/components/SaveButton";
import TrustpilotStars from "@/components/TrustpilotStars";
import { brokerIsRecommended, type BrokerView } from "@/lib/broker-types";
import { cardFacts } from "@/lib/broker-facts";
import { brokerSuits } from "@/lib/broker-suits";

// One broker card, shared by the Brokers page and the "Find my broker"
// results so both look the same. Moved out of BrokerDirectory unchanged,
// apart from the optional Compare button and the optional `children` slot.

function BrokerSuits({ broker }: { broker: BrokerView }) {
  const suits = brokerSuits(broker);
  if (!suits.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5">
      {suits.map((suit) => (
        <li key={suit.id}>
          <span className="inline-flex items-center rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted">
            {suit.label}
          </span>
        </li>
      ))}
    </ul>
  );
}

function BrokerFactList({ broker }: { broker: BrokerView }) {
  const facts = cardFacts(broker);
  if (!facts.length) {
    return <p className="meta mt-4">Not published on the pages we checked.</p>;
  }
  return (
    <>
      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="eyebrow">{fact.label}</dt>
            <dd className="mt-1 text-sm font-semibold text-foreground">{fact.value}</dd>
          </div>
        ))}
      </dl>
      {facts.length < 3 ? <p className="meta mt-3">Other figures were not published on the pages we checked.</p> : null}
    </>
  );
}

export default function BrokerCard({
  broker,
  index,
  selected = false,
  listingQuery = "",
  onToggleCompare,
  children,
}: {
  broker: BrokerView;
  index: number;
  selected?: boolean;
  listingQuery?: string;
  /** Leave out to hide the Compare button (the quiz results do). */
  onToggleCompare?: () => void;
  /** Extra content under the facts, e.g. why a broker matched a quiz. */
  children?: ReactNode;
}) {
  return (
    <li
      className="broker-card lift-card group relative flex cursor-pointer flex-col rounded-xl border border-border bg-surface p-4 sm:p-5"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="flex items-start gap-3">
        <BrokerLogo name={broker.name} logo={broker.logo} logoBg={broker.logoBg} size="sm" />
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-base font-semibold tracking-tight text-foreground">
            <Link
              href={
                listingQuery
                  ? `/brokers/${broker.id}?back=${encodeURIComponent(listingQuery)}`
                  : `/brokers/${broker.id}`
              }
              className="card-stretch rounded-xl"
            >
              {broker.name}
            </Link>
          </h2>
          {broker.founded && <p className="meta mt-0.5">Since {broker.founded}</p>}
          {broker.trustpilot && (
            <div className="relative z-10 mt-1.5">
              <TrustpilotStars rating={broker.trustpilot} size="sm" />
            </div>
          )}
        </div>
        <div className="relative z-10 shrink-0">
          <SaveButton kind="broker" id={broker.id} name={broker.name} />
        </div>
      </div>
      {brokerIsRecommended(broker) && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          <OurChoiceBadge />
        </div>
      )}

      {broker.tagline && (
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{broker.tagline}</p>
      )}

      <BrokerSuits broker={broker} />
      <BrokerFactList broker={broker} />
      {children}

      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        {onToggleCompare ? (
        <button
          type="button"
          aria-pressed={selected}
          onClick={onToggleCompare}
          className={`relative z-10 inline-flex min-h-11 items-center rounded-lg border px-3 text-xs font-semibold transition-colors duration-150 ${
            selected
              ? "border-accent bg-accent/12 text-foreground"
              : "border-border-strong text-muted hover:border-subtle hover:text-foreground"
          }`}
        >
          {selected ? "In compare" : "Compare"}
        </button>
        ) : (
          <span />
        )}
        <Link
          href={
            listingQuery
              ? `/brokers/${broker.id}?back=${encodeURIComponent(listingQuery)}`
              : `/brokers/${broker.id}`
          }
          className="relative z-10 inline-flex min-h-11 items-center text-sm font-semibold text-foreground"
        >
          View
          <span className="sr-only"> {broker.name}</span>
          <span
            aria-hidden="true"
            className="ml-1 transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transform-none"
          >
            →
          </span>
        </Link>
      </div>
    </li>
  );
}

