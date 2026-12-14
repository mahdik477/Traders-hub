"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { TriangleAlert, X } from "lucide-react";
import PriceChart from "@/components/PriceChart";
import {
  MAINSTREAM,
  MEMES,
  MEME_CATEGORY_LABELS,
  MEME_LESSONS,
  cryptoProfile,
  type CryptoProfile,
  type MemeCategory,
} from "@/lib/crypto-coins";
import type { CryptoPricePayload, CryptoQuote } from "@/lib/crypto-quote-types";

const PLACEHOLDER = [42, 44, 43, 46, 45, 47, 46, 49, 48, 50, 49, 51, 50, 52];

/** Brand colours, lifted enough to read on the black page. */
const BRAND: Record<string, string> = {
  bitcoin: "#f7931a",
  ethereum: "#8b9cf7",
  solana: "#2ee0c8",
  binancecoin: "#f3d03a",
  ripple: "#8ea4c0",
  cardano: "#4c84ff",
  dogecoin: "#c9a227",
  "shiba-inu": "#ff5a36",
  pepe: "#5cbf3a",
  bonk: "#ff7a33",
  dogwifcoin: "#f0b4c4",
  floki: "#e8a04a",
  popcat: "#ff8fb8",
  "based-brett": "#4aa3ff",
  "goatseus-maximus": "#b6e36a",
};

/** Distinct accents for coins we have not assigned a brand colour. Stable per id. */
const PALETTE = [
  "#7eb6ff",
  "#c4a1ff",
  "#6ec6e6",
  "#e07a9a",
  "#9b8cff",
  "#5fd0c0",
  "#f0a0c8",
  "#a8d08a",
  "#d4a0e8",
  "#7ec8e8",
];

function coinInk(id: string): string {
  const brand = BRAND[id];
  if (brand) return brand;
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length];
}

type Filter = "featured" | MemeCategory;
type PriceStatus = "loading" | "live" | "unavailable";

export default function CryptoMarket({ view }: { view: "mainstream" | "memes" }) {
  const { payload, status } = useCryptoPrices();
  const [filter, setFilter] = useState<Filter>("featured");
  const [openId, setOpenId] = useState<string | null>(null);
  const [held, setHeld] = useState<CryptoQuote | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  const coins =
    view === "mainstream"
      ? MAINSTREAM
      : filter === "featured"
        ? MEMES.filter((coin) => coin.featured)
        : MEMES.filter((coin) => coin.categories.includes(filter));

  const liveQuote = openId ? quoteFor(payload, openId) : null;
  const openQuote = liveQuote ?? (held && held.id === openId ? held : null);
  const openProfile = openId ? cryptoProfile(openId) ?? null : null;

  function open(id: string, element: HTMLElement) {
    trigger.current = element;
    setOpenId(id);
    setHeld(quoteFor(payload, id));
  }

  function close() {
    setOpenId(null);
    trigger.current?.focus();
  }

  return (
    <div className="mt-8">
      <p className="sr-only" aria-live="polite">
        {status === "loading" ? "Live prices loading." : status === "unavailable" ? "Live prices unavailable." : "Live prices loaded."}
      </p>

      {view === "memes" ? (
        <>
          <RiskNote />
          <Lessons />
          <section aria-labelledby="meme-coins-heading" className="mt-12">
            <h2 id="meme-coins-heading" className="section-title text-2xl sm:text-3xl">
              A few meme coins
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              Six to start. The other chips show a smaller group, not a longer list. Open a coin for what it is.
            </p>
            <CategoryBar filter={filter} onChange={setFilter} />
            <CoinGrid coins={coins} payload={payload} status={status} onOpen={open} />
          </section>
          <Movers payload={payload} status={status} onOpen={open} />
        </>
      ) : (
        <section aria-labelledby="major-coins-heading">
          <h2 id="major-coins-heading" className="section-title text-2xl sm:text-3xl">
            Major coins
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Public prices only. A 24-hour change is not a forecast, and nothing here is a suggestion to buy, sell or hold.
          </p>
          <CoinGrid coins={coins} payload={payload} status={status} onOpen={open} />
        </section>
      )}

      <SourceNote payload={payload} status={status} />

      {openId && (
        <CoinPanel profile={openProfile} quote={openQuote} onClose={close} />
      )}
    </div>
  );
}

function useCryptoPrices(): { payload: CryptoPricePayload | null; status: PriceStatus } {
  const [payload, setPayload] = useState<CryptoPricePayload | null>(null);
  const [status, setStatus] = useState<PriceStatus>("loading");

  useEffect(() => {
    let ignore = false;

    async function pull() {
      try {
        const response = await fetch("/api/crypto-prices", { signal: AbortSignal.timeout(12000) });
        if (!response.ok) throw new Error("status");
        const next = (await response.json()) as CryptoPricePayload;
        if (ignore) return;
        setPayload(next);
        setStatus(next.source === "none" || Object.keys(next.quotes).length === 0 ? "unavailable" : "live");
      } catch {
        if (ignore) return;
        setStatus((current) => (current === "live" ? "live" : "unavailable"));
      }
    }

    pull();
    const timer = window.setInterval(pull, 60_000);
    const onShow = () => {
      if (!document.hidden) pull();
    };
    document.addEventListener("visibilitychange", onShow);
    return () => {
      ignore = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, []);

  return { payload, status };
}

function CoinGrid({
  coins,
  payload,
  status,
  onOpen,
}: {
  coins: CryptoProfile[];
  payload: CryptoPricePayload | null;
  status: PriceStatus;
  onOpen: (id: string, element: HTMLElement) => void;
}) {
  return (
    <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {coins.map((coin, index) => (
        <li key={coin.id} className="sg-in" style={{ animationDelay: `${index * 55}ms` }}>
          <CoinTile
            coin={coin}
            quote={payload?.quotes[coin.id]}
            status={status}
            onOpen={onOpen}
          />
        </li>
      ))}
    </ul>
  );
}

function CoinTile({
  coin,
  quote,
  status,
  onOpen,
}: {
  coin: CryptoProfile;
  quote: CryptoQuote | undefined;
  status: PriceStatus;
  onOpen: (id: string, element: HTMLElement) => void;
}) {
  const ink = coinInk(coin.id);
  return (
    <button
      type="button"
      className="crypto-tile sg-tile h-full w-full"
      style={{ ["--sg-ink-raw" as string]: ink }}
      aria-label={`Open details for ${coin.name}`}
      onClick={(event) => onOpen(coin.id, event.currentTarget)}
    >
      <span className="sg-tile-copy">
        <span className="flex items-baseline justify-between gap-3">
          <span className="sg-display block text-2xl">{coin.name}</span>
          <span className="font-mono text-xs tracking-[0.14em]" style={{ color: ink }}>
            {coin.symbol}
          </span>
        </span>
        <span className="sg-tile-hint">{coin.hint}</span>
        <QuoteLine symbol={coin.symbol} quote={quote} status={status} />
        <span className="meta mt-1 block">
          Mcap {compactUsd(quote?.marketCap ?? null)} · Vol {compactUsd(quote?.volume ?? null)}
        </span>
      </span>
      <span className="sg-tile-chart">
        <PriceChart
          data={quote?.points ?? PLACEHOLDER}
          color={ink}
          variant="small"
          live={Boolean(quote) && !quote?.delayed}
          placeholder={!quote}
        />
      </span>
    </button>
  );
}

function QuoteLine({
  symbol,
  quote,
  status,
}: {
  symbol: string;
  quote: CryptoQuote | undefined;
  status: PriceStatus;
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

  if (!quote) {
    const label = status === "loading" ? "Price loading" : "Live price unavailable";
    return <span className="sg-quote-hold mt-2 block">{label}</span>;
  }

  return (
    <span className="sg-quote">
      <span className="sg-quote-main">
        <span className="sg-ticker">{symbol}</span>
        <span className={`sg-quote-price${flash ? ` is-${flash}` : ""}`}>{formatPrice(quote.price)}</span>
        <span className={`sg-change ${changeClass(quote.changePct)}`}>{formatChange(quote.changePct)}</span>
      </span>
      <span className="sr-only">
        {`${symbol}. ${quote.changePct < 0 ? "Down" : "Up"} ${Math.abs(quote.changePct).toFixed(2)} percent in 24 hours.`}
        {quote.delayed ? " Price delayed." : ""}
      </span>
      {quote.delayed && <span className="sg-quote-note">Delayed</span>}
    </span>
  );
}

function CategoryBar({ filter, onChange }: { filter: Filter; onChange: (next: Filter) => void }) {
  const options: { id: Filter; label: string }[] = [
    { id: "featured", label: "On this page" },
    ...(Object.keys(MEME_CATEGORY_LABELS) as MemeCategory[]).map((id) => ({
      id,
      label: MEME_CATEGORY_LABELS[id],
    })),
  ];

  return (
    <div className="nav-scroll mt-5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Meme coin groups">
      {options.map((option) => {
        const selected = option.id === filter;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-sm font-medium ${
              selected
                ? "border-accent bg-accent/15 text-foreground"
                : "border-border-strong bg-surface text-muted hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function Lessons() {
  return (
    <section aria-labelledby="meme-lessons-heading" className="mt-10">
      <h2 id="meme-lessons-heading" className="section-title text-2xl sm:text-3xl">
        Before the coins
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
        Six short points. Meme coins are a different thing from Bitcoin, and most of the difference is risk.
      </p>
      <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {MEME_LESSONS.map((lesson, index) => (
          <li
            key={lesson.title}
            className="sg-in rounded-2xl border border-border bg-surface p-4"
            style={{ animationDelay: `${index * 45}ms` }}
          >
            <h3 className="text-sm font-semibold text-foreground">{lesson.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{lesson.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Movers({
  payload,
  status,
  onOpen,
}: {
  payload: CryptoPricePayload | null;
  status: PriceStatus;
  onOpen: (id: string, element: HTMLElement) => void;
}) {
  const movers = payload?.movers ?? [];
  const fromCategory = payload?.moversScope === "category";

  return (
    <section aria-labelledby="meme-movers-heading" className="mt-12">
      <h2 id="meme-movers-heading" className="section-title text-2xl sm:text-3xl">
        Biggest 24h moves
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
        {fromCategory
          ? "Five coins from CoinGecko’s meme-token list, limited to larger names, then sorted by how far the price moved today. Up or down. A big move is not a reason to trade."
          : "Five of the meme coins on this page, sorted by today’s move. The wider meme-token list was unavailable. A big move is not a reason to trade."}
      </p>
      {status === "loading" && movers.length === 0 ? (
        <p className="meta mt-4">Loading the mover list.</p>
      ) : movers.length === 0 ? (
        <p className="meta mt-4">The mover list is unavailable right now. The coin cards above still explain the ones we wrote up.</p>
      ) : (
        <ul className="mt-5 grid grid-cols-1 gap-2 lg:grid-cols-2">
          {movers.map((quote) => {
            const ink = coinInk(quote.id);
            return (
            <li key={quote.id}>
              <button
                type="button"
                className="relative flex w-full items-center gap-3 overflow-hidden rounded-xl border bg-surface py-2.5 pr-3 pl-4 text-left"
                style={{
                  ["--sg-ink-raw" as string]: ink,
                  borderColor: `color-mix(in srgb, ${ink} 42%, var(--color-border))`,
                  background: `radial-gradient(90% 120% at 0% 0%, color-mix(in srgb, ${ink} 16%, transparent), transparent 58%), var(--color-surface)`,
                }}
                onClick={(event) => onOpen(quote.id, event.currentTarget)}
              >
                <span aria-hidden="true" className="absolute inset-y-2 left-0 w-0.5 rounded-full" style={{ background: ink }} />
                <span className="w-14 shrink-0 font-mono text-xs tracking-[0.12em]" style={{ color: ink }}>
                  {quote.symbol}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-foreground">{quote.name}</span>
                  <span className="mt-0.5 block font-mono text-xs text-muted">{formatPrice(quote.price)}</span>
                </span>
                <span className={`sg-change shrink-0 font-mono text-xs ${changeClass(quote.changePct)}`}>
                  {formatChange(quote.changePct)}
                </span>
                <span className="relative h-8 w-16 shrink-0 sm:h-10 sm:w-24" aria-hidden="true">
                  <PriceChart data={quote.points} color={ink} variant="small" live={!quote.delayed} />
                </span>
              </button>
            </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function RiskNote() {
  return (
    <section aria-labelledby="meme-risk-heading" className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <div className="flex gap-3">
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
        <div>
          <h2 id="meme-risk-heading" className="text-sm font-semibold text-foreground">
            Meme coins can collapse
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            They can lose most of their value in a day. This page explains what they are and shows public prices. It is
            not a suggestion to buy, sell or hold any coin.{" "}
            <Link
              href="/disclaimer"
              className="font-medium text-foreground underline decoration-border-strong underline-offset-2 hover:text-accent"
            >
              Read the full disclaimer
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

function SourceNote({ payload, status }: { payload: CryptoPricePayload | null; status: PriceStatus }) {
  const source =
    payload?.source === "yahoo"
      ? "Yahoo Finance"
      : payload?.source === "cache"
        ? "a saved copy of the last successful fetch"
        : "CoinGecko’s public market data";
  const savedAt = payload?.updatedAt ? formatSavedAt(payload.updatedAt) : null;

  return (
    <p className="meta mt-8 max-w-2xl">
      {status === "unavailable"
        ? `Live prices are unavailable right now.${savedAt ? ` Last updated at ${savedAt}.` : ""} The explanations above do not depend on them.`
        : `Figures come from ${source}. They can be delayed or briefly wrong. A coin with no figure was missing from this response, not hidden. Market cap and volume show a dash when the source did not provide them.${
            savedAt ? ` These figures were saved at ${savedAt}.` : ""
          }`}
    </p>
  );
}

function formatSavedAt(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function CoinPanel({
  profile,
  quote,
  onClose,
}: {
  profile: CryptoProfile | null;
  quote: CryptoQuote | null;
  onClose: () => void;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const name = profile?.name ?? quote?.name ?? "This coin";
  const symbol = profile?.symbol ?? quote?.symbol ?? "";
  const ink = coinInk(profile?.id ?? quote?.id ?? name);
  const about = profile
    ? profile.about
    : [
        `${name} is on CoinGecko’s meme-token list. We have not written a profile for it.`,
        "The figures are public market data. A large 24-hour move is not a reason to trade it, and it is not a measure of quality.",
      ];

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previous;
    };
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab" || !ref.current) return;
    const items = ref.current.querySelectorAll<HTMLElement>("a, button, input, select, textarea");
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-stretch sm:justify-end">
      <button type="button" aria-label="Close details" className="sg-backdrop absolute inset-0" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className={`sg-panel relative z-10 flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl border bg-background outline-none sm:max-h-none sm:rounded-none sm:border-y-0 sm:border-r-0 ${
          ready ? "is-in" : ""
        }`}
        style={{
          ["--sg-ink-raw" as string]: ink,
          borderColor: `color-mix(in srgb, ${ink} 45%, var(--color-border))`,
        }}
      >
        <span aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-1" style={{ background: ink }} />
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-8">
          <p className="text-[11px] font-medium tracking-[0.16em] text-subtle uppercase">
            {profile ? "Coin details" : "Market data only"}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-11 items-center justify-center rounded-full border border-border text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 pb-28 sm:px-8 sm:pb-10">
          <p className="font-mono text-xs tracking-[0.16em]" style={{ color: ink }}>
            {symbol}
          </p>
          <h2 id={titleId} className="sg-display mt-2 text-3xl leading-tight sm:text-4xl">
            {name}
          </h2>
          {profile && profile.categories.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {profile.categories.map((id) => (
                <li key={id} className="pill">
                  {MEME_CATEGORY_LABELS[id]}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4">
            <QuoteLine symbol={symbol} quote={quote ?? undefined} status={quote ? "live" : "unavailable"} />
          </div>
          <div
            className="relative mt-4 h-36 overflow-hidden rounded-xl border bg-surface"
            style={{
              borderColor: `color-mix(in srgb, ${ink} 40%, var(--color-border))`,
              background: `radial-gradient(80% 90% at 100% 100%, color-mix(in srgb, ${ink} 18%, transparent), transparent 60%), var(--color-surface)`,
            }}
          >
            <PriceChart
              data={quote?.points ?? PLACEHOLDER}
              color={ink}
              variant="hero"
              live={Boolean(quote) && !quote?.delayed}
              placeholder={!quote}
            />
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-2">
            <Stat label="Market cap" value={compactUsd(quote?.marketCap ?? null)} />
            <Stat label="24h volume" value={compactUsd(quote?.volume ?? null)} />
          </dl>
          <div className="mt-6 space-y-3">
            {about.map((paragraph) => (
              <p key={paragraph} className="text-sm leading-6 text-muted">
                {paragraph}
              </p>
            ))}
          </div>
          {profile && (
            <p className="mt-4">
              <Link href={`/crypto/${profile.id}`} className="text-sm font-medium text-foreground underline underline-offset-2 hover:text-accent">
                Open the {profile.name} page
              </Link>
            </p>
          )}
          <p className="mt-6 text-sm leading-6 text-subtle">
            Public market data. Not a recommendation, and not a forecast.
          </p>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-3">
      <dt className="text-[11px] font-medium tracking-[0.12em] text-subtle uppercase">{label}</dt>
      <dd className="mt-1 text-sm font-medium leading-5 text-foreground">{value}</dd>
    </div>
  );
}

function quoteFor(payload: CryptoPricePayload | null, id: string): CryptoQuote | null {
  if (!payload) return null;
  return payload.quotes[id] ?? payload.movers.find((quote) => quote.id === id) ?? null;
}

function formatPrice(price: number): string {
  if (!Number.isFinite(price)) return "—";
  if (price >= 1000) {
    return price.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  }
  if (price >= 1) {
    return price.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  if (price >= 0.01) {
    return price.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 4, maximumFractionDigits: 4 });
  }
  return price.toLocaleString("en-US", { style: "currency", currency: "USD", maximumSignificantDigits: 4 });
}

function compactUsd(value: number | null): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

function changeClass(changePct: number): string {
  if (!Number.isFinite(changePct) || Math.abs(changePct) < 0.005) return "is-flat";
  return changePct < 0 ? "is-down" : "is-up";
}

function formatChange(changePct: number): string {
  if (!Number.isFinite(changePct) || Math.abs(changePct) < 0.005) return "0.00%";
  const sign = changePct < 0 ? "−" : "+";
  return `${sign}${Math.abs(changePct).toFixed(2)}% ${changePct < 0 ? "▼" : "▲"}`;
}
