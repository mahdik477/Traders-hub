"use client";

import { useEffect, useState } from "react";
import PriceChart from "@/components/PriceChart";
import SaveButton from "@/components/SaveButton";
import type { CryptoPricePayload } from "@/lib/crypto-quote-types";

export default function CryptoCoinLive({ id, name, symbol }: { id: string; name: string; symbol: string }) {
  const [payload, setPayload] = useState<CryptoPricePayload | null>(null);
  const [status, setStatus] = useState<"loading" | "live" | "unavailable">("loading");

  useEffect(() => {
    let ignore = false;
    fetch("/api/crypto-prices", { signal: AbortSignal.timeout(12000) })
      .then((response) => {
        if (!response.ok) throw new Error("status");
        return response.json() as Promise<CryptoPricePayload>;
      })
      .then((next) => {
        if (ignore) return;
        setPayload(next);
        setStatus(next.quotes[id] ? "live" : "unavailable");
      })
      .catch(() => {
        if (!ignore) setStatus("unavailable");
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  const quote = payload?.quotes[id];
  const when = payload?.updatedAt
    ? new Date(payload.updatedAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <div className="mt-6 rounded-lg border border-border bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {status === "loading" && "Price loading"}
          {status === "unavailable" && `Live price unavailable${when ? `. Last updated at ${when}` : ""}`}
          {status === "live" && quote && (
            <span className="font-mono text-foreground">
              {symbol} {quote.price} {quote.delayed ? "(delayed)" : ""}
            </span>
          )}
        </p>
        <SaveButton kind="coin" id={id} name={name} variant="label" />
      </div>
      {quote && quote.points.length > 1 && (
        <div className="relative mt-3 h-24">
          <PriceChart data={quote.points} color="#e0b44a" variant="small" live={!quote.delayed} />
        </div>
      )}
    </div>
  );
}
