"use client";

import { useEffect, useRef, useState } from "react";
import PriceChart from "@/components/PriceChart";
import type { SignalMarket } from "@/lib/signal-group-types";
import type { MarketQuote, PricePayload } from "@/lib/market-quote-types";

const TICKER: Record<SignalMarket, string> = {
  gold: "XAU/USD",
  "forex-majors": "EUR/USD",
  "forex-minors": "EUR/GBP",
  indices: "NAS100",
  crypto: "BTC/USD",
  oil: "WTI",
  "stocks-options": "SPX500",
};

/** `failed` is true once a request has gone wrong and there is no price to show. */
export function useMarketQuotes(enabled: boolean): { payload: PricePayload | null; failed: boolean } {
  const [payload, setPayload] = useState<PricePayload | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let ignore = false;
    async function pull() {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/prices", { cache: "no-store" });
        if (!response.ok) throw new Error(`prices ${response.status}`);
        const next = (await response.json()) as PricePayload;
        if (ignore) return;
        setPayload(next);
        setFailed(false);
      } catch {
        /* Keep the last real prices if there are any. */
        if (!ignore) setFailed(true);
      }
    }
    pull();
    const timer = window.setInterval(pull, 10000);
    const onShow = () => {
      if (!document.hidden) pull();
    };
    document.addEventListener("visibilitychange", onShow);
    return () => {
      ignore = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [enabled]);
  return { payload, failed: failed && payload === null };
}

export function QuoteLine({
  id,
  quote,
  loading,
}: {
  id: SignalMarket;
  quote: MarketQuote | undefined;
  loading: boolean;
}) {
  const [flash, setFlash] = useState<"up" | "down" | null>(null);
  const previous = useRef<number | null>(null);
  useEffect(() => {
    if (!quote) return;
    const last = previous.current;
    previous.current = quote.price;
    if (last == null || last === quote.price) return;
    const direction = quote.price > last ? "up" : "down";
    const frame = requestAnimationFrame(() => setFlash(direction));
    const timer = window.setTimeout(() => setFlash(null), 600);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [quote]);

  const closed = Boolean(quote?.closed);
  return (
    <span className="sg-quote">
      {quote ? (
        <>
          <span className="sg-quote-main">
            <span className="sg-ticker">{TICKER[id]}</span>
            <span className={`sg-quote-price${flash ? ` is-${flash}` : ""}`}>{formatPrice(id, quote.price)}</span>
            {/* While a market is closed the window reaches back past the weekend, so a
                "24 hours" change would be misleading. Show it only while trading. */}
            {!closed && <span className={`sg-change ${changeClass(quote.changePct)}`}>{formatChange(quote.changePct)}</span>}
          </span>
          <span className="sr-only">
            {closed
              ? `${TICKER[id]}.`
              : `${TICKER[id]}. ${quote.changePct < 0 ? "Down" : "Up"} ${Math.abs(quote.changePct).toFixed(2)} percent in 24 hours.`}
            {closed ? " Market closed." : ""}
            {quote.delayed ? " Price delayed." : ""}
          </span>
        </>
      ) : (
        <span className="sg-quote-hold">{loading ? "Loading price" : "Price unavailable"}</span>
      )}
      {quote?.delayed && <span className="sg-quote-note">Delayed</span>}
      {closed && (
        <span className="sg-quote-note">{quote?.opensIn ? `Market closed · opens in ${quote.opensIn}` : "Market closed"}</span>
      )}
    </span>
  );
}

/** The market's real recent prices, or nothing at all. */
export function QuoteChart({ quote }: { quote: MarketQuote | undefined }) {
  if (!quote || quote.points.length < 2) return null;
  return (
    <span className="sg-row-chart">
      <PriceChart data={quote.points} color="var(--color-gold)" variant="small" live={!quote.closed && !quote.delayed} />
    </span>
  );
}

function formatPrice(id: SignalMarket, price: number): string {
  if (id === "forex-majors" || id === "forex-minors") return price.toFixed(4);
  return `$${price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function changeClass(changePct: number): string {
  if (changePct <= -0.005) return "is-down";
  if (changePct >= 0.005) return "is-up";
  return "is-flat";
}

function formatChange(changePct: number): string {
  if (Math.abs(changePct) < 0.005) return "0.00%";
  const arrow = changePct < 0 ? "▼" : "▲";
  const sign = changePct < 0 ? "−" : "+";
  return `${sign}${Math.abs(changePct).toFixed(2)}% ${arrow}`;
}
