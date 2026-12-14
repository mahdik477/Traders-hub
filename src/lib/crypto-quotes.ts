import { CURATED_IDS, MEME_IDS, cryptoProfile } from "@/lib/crypto-coins";
import type { CryptoMoverScope, CryptoPricePayload, CryptoQuote } from "@/lib/crypto-quote-types";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** Fresh enough for a directory. CoinGecko's public API is strict about rate limits. */
const FRESH_MS = 45_000;
/** Keep the last good figures for hours, so a rate limit does not blank the page. */
const STALE_MS = 6 * 60 * 60_000;
const MOVER_LIMIT = 5;
const CATEGORY_POOL = 20;

const YAHOO: Record<string, string> = {
  bitcoin: "BTC-USD",
  ethereum: "ETH-USD",
  solana: "SOL-USD",
  binancecoin: "BNB-USD",
  ripple: "XRP-USD",
  cardano: "ADA-USD",
  dogecoin: "DOGE-USD",
  "shiba-inu": "SHIB-USD",
  bonk: "BONK-USD",
  dogwifcoin: "WIF-USD",
  floki: "FLOKI-USD",
  tether: "USDT-USD",
  "usd-coin": "USDC-USD",
  tron: "TRX-USD",
  chainlink: "LINK-USD",
  stellar: "XLM-USD",
  monero: "XMR-USD",
  zcash: "ZEC-USD",
  // Pepe, Popcat and Brett have no Yahoo listing. GOAT-USD is a different
  // coin (Goatcoin), so it is left out rather than showing the wrong price.
};

type CacheEntry = {
  /** When these figures were actually fetched. Not moved forward when we reuse them. */
  fetchedAt: number;
  /** Don't hit the public APIs again until this time. */
  nextTry: number;
  body: CryptoPricePayload;
};

const memory = globalThis as typeof globalThis & { __tolaCryptoCache?: CacheEntry | null };
let cache: CacheEntry | null = memory.__tolaCryptoCache ?? null;
let pending: Promise<CryptoPricePayload> | null = null;

function remember(entry: CacheEntry) {
  cache = entry;
  memory.__tolaCryptoCache = entry;
}

export function getCryptoPrices(): Promise<CryptoPricePayload> {
  const now = Date.now();
  if (cache && now < cache.nextTry) return Promise.resolve(cache.body);
  if (!pending) {
    pending = load(now).finally(() => {
      pending = null;
    });
  }
  return pending;
}

async function load(now: number): Promise<CryptoPricePayload> {
  try {
    const body = await fromCoinGecko();
    remember({ fetchedAt: now, nextTry: now + FRESH_MS, body });
    return body;
  } catch {
    if (cache && now - cache.fetchedAt < STALE_MS) {
      const body = markDelayed(cache.body);
      remember({ fetchedAt: cache.fetchedAt, nextTry: now + 60_000, body });
      return body;
    }
    try {
      const yahoo = await fromYahoo();
      const merged = cache ? mergeQuotes(markDelayed(cache.body), yahoo) : yahoo;
      remember({ fetchedAt: now, nextTry: now + FRESH_MS, body: merged });
      return merged;
    } catch {
      if (cache) {
        const body = markDelayed(cache.body);
        remember({ fetchedAt: cache.fetchedAt, nextTry: now + 60_000, body });
        return body;
      }
      const empty = emptyPayload();
      remember({ fetchedAt: now, nextTry: now + 15_000, body: empty });
      return empty;
    }
  }
}

/** Keep any coin the backup source missed, so a meme card does not go blank. */
function mergeQuotes(previous: CryptoPricePayload, next: CryptoPricePayload): CryptoPricePayload {
  return {
    ...next,
    quotes: { ...previous.quotes, ...next.quotes },
    movers: next.movers.length ? next.movers : previous.movers,
    updatedAt: next.updatedAt ?? previous.updatedAt,
  };
}

function markDelayed(body: CryptoPricePayload): CryptoPricePayload {
  const mark = (quote: CryptoQuote): CryptoQuote => ({ ...quote, delayed: true });
  return {
    ...body,
    source: "cache",
    delayed: true,
    quotes: Object.fromEntries(Object.entries(body.quotes).map(([id, quote]) => [id, mark(quote)])),
    movers: body.movers.map(mark),
  };
}

async function fromCoinGecko(): Promise<CryptoPricePayload> {
  const ids = CURATED_IDS.join(",");
  // One call at a time. Two at once was enough to hit CoinGecko's public limit
  // and leave the meme cards with no price.
  const listed = await geckoMarkets(`ids=${encodeURIComponent(ids)}&sparkline=true`);
  const category = await geckoMarkets(
    `category=meme-token&order=market_cap_desc&per_page=${CATEGORY_POOL}&page=1&sparkline=true`,
  ).catch(() => [] as GeckoRow[]);
  if (listed.length === 0) throw new Error("coingecko empty");

  const quotes: Record<string, CryptoQuote> = {};
  for (const row of listed) {
    const quote = quoteFromGecko(row, false);
    if (quote) quotes[quote.id] = quote;
  }
  if (Object.keys(quotes).length === 0) throw new Error("coingecko empty");

  const categoryQuotes = category.map((row) => quoteFromGecko(row, false)).filter((quote) => quote != null);
  const moversScope: CryptoMoverScope = categoryQuotes.length > 0 ? "category" : "listed";
  const pool =
    categoryQuotes.length > 0
      ? categoryQuotes
      : MEME_IDS.map((id) => quotes[id]).filter((quote) => quote != null);

  return {
    source: "coingecko",
    updatedAt: new Date().toISOString(),
    quotes,
    movers: pickMovers(pool),
    moversScope,
    delayed: false,
  };
}

async function fromYahoo(): Promise<CryptoPricePayload> {
  const rows = await Promise.all(
    CURATED_IDS.map(async (id) => {
      const symbol = YAHOO[id];
      const profile = cryptoProfile(id);
      if (!symbol || !profile) return null;
      try {
        return await yahooQuote(id, symbol, profile.name, profile.symbol);
      } catch {
        return null;
      }
    }),
  );
  const quotes: Record<string, CryptoQuote> = {};
  for (const quote of rows) {
    if (quote) quotes[quote.id] = quote;
  }
  if (Object.keys(quotes).length === 0) throw new Error("yahoo empty");
  const pool = MEME_IDS.map((id) => quotes[id]).filter((quote) => quote != null);
  return {
    source: "yahoo",
    updatedAt: new Date().toISOString(),
    quotes,
    movers: pickMovers(pool),
    moversScope: "listed",
    delayed: true,
  };
}

function emptyPayload(): CryptoPricePayload {
  return {
    source: "none",
    updatedAt: null,
    quotes: {},
    movers: [],
    moversScope: "listed",
    delayed: true,
  };
}

type GeckoRow = {
  id?: string;
  symbol?: string;
  name?: string;
  current_price?: number;
  market_cap?: number | null;
  total_volume?: number | null;
  price_change_percentage_24h?: number | null;
  sparkline_in_7d?: { price?: Array<number | null> };
};

async function geckoMarkets(query: string): Promise<GeckoRow[]> {
  const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&${query}`;
  const data = await getJson(url, {
    Accept: "application/json",
    "User-Agent": "Tola/1.0 (educational directory; +https://tradox-theta.vercel.app)",
  });
  if (!Array.isArray(data)) throw new Error("coingecko shape");
  return data as GeckoRow[];
}

function quoteFromGecko(row: GeckoRow, delayed: boolean): CryptoQuote | null {
  const id = row.id;
  const price = Number(row.current_price);
  if (!id || !Number.isFinite(price)) return null;
  const spark = (row.sparkline_in_7d?.price ?? []).filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  const points = spark.length >= 2 ? spark.slice(-24) : [price, price];
  points[points.length - 1] = price;
  const reported = Number(row.price_change_percentage_24h);
  const ago = points[0] || price;
  const changePct = Number.isFinite(reported) ? reported : ago ? ((price - ago) / ago) * 100 : 0;
  const profile = cryptoProfile(id);
  return {
    id,
    symbol: (profile?.symbol ?? row.symbol ?? id).toUpperCase(),
    name: profile?.name ?? row.name ?? id,
    price,
    changePct,
    marketCap: finite(row.market_cap),
    volume: finite(row.total_volume),
    points,
    delayed,
  };
}

type YahooChart = {
  timestamp?: number[];
  indicators?: { quote?: Array<{ close?: Array<number | null> }> };
  meta?: { regularMarketPrice?: number; regularMarketVolume?: number };
};

async function yahooQuote(id: string, symbol: string, name: string, ticker: string): Promise<CryptoQuote | null> {
  const chart = await yahooChart(symbol);
  const price = Number(chart.meta?.regularMarketPrice);
  if (!Number.isFinite(price)) return null;
  const closes = since(chart, Date.now() - 24 * 60 * 60 * 1000);
  const points = closes.length >= 2 ? closes : [price, price];
  points[points.length - 1] = price;
  const ago = points[0] || price;
  const volume = finite(chart.meta?.regularMarketVolume);
  return {
    id,
    symbol: ticker,
    name,
    price,
    changePct: ago ? ((price - ago) / ago) * 100 : 0,
    marketCap: null,
    volume,
    points,
    delayed: true,
  };
}

async function yahooChart(symbol: string): Promise<YahooChart> {
  const hosts = ["query1", "query2"];
  let lastError: unknown;
  for (const host of hosts) {
    try {
      const url = `https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=5d&interval=1h`;
      const data = await getJson(url, { "User-Agent": UA, Accept: "application/json" });
      const result = data?.chart?.result?.[0] as YahooChart | undefined;
      if (result?.meta && Number.isFinite(Number(result.meta.regularMarketPrice))) return result;
      lastError = new Error("yahoo empty");
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("yahoo");
}

function since(chart: YahooChart, fromMs: number): number[] {
  const times = chart.timestamp ?? [];
  const values = chart.indicators?.quote?.[0]?.close ?? [];
  const points: number[] = [];
  for (let index = 0; index < times.length; index += 1) {
    const value = values[index];
    if (times[index] * 1000 >= fromMs && typeof value === "number" && Number.isFinite(value)) points.push(value);
  }
  return points;
}

async function getJson(url: string, headers: Record<string, string>) {
  const response = await fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (response.status === 429) throw new Error("rate limited");
  if (!response.ok) throw new Error(`${response.status}`);
  return response.json();
}

function finite(value: unknown): number | null {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

/** Largest absolute 24h moves, so the list is not a board of winners. */
function pickMovers(quotes: CryptoQuote[]): CryptoQuote[] {
  const seen = new Set<string>();
  return [...quotes]
    .filter((quote) => {
      if (!Number.isFinite(quote.changePct) || !Number.isFinite(quote.price) || quote.price <= 0) return false;
      if (seen.has(quote.id)) return false;
      seen.add(quote.id);
      return true;
    })
    .sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct))
    .slice(0, MOVER_LIMIT);
}
