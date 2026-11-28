import { CURRENCY_CODES, type CurrencyCode, type FxPayload, type FxRates } from "@/lib/currencies";

// Live exchange rates against the US dollar, for the currency picker.
//
// Same free source the signal-groups price tiles already use (Yahoo
// Finance), one pair per currency. If Yahoo is missing a pair, a second
// free source (open.er-api.com, no key) fills the gap. Results are kept for
// ten minutes on the server so visitors don't each cause a fresh fetch, and
// the last good set is reused if both sources fail.

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const KEEP_MS = 10 * 60 * 1000;

let cache: { at: number; body: FxPayload } | null = null;

async function getJson(url: string, headers: Record<string, string>) {
  const response = await fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

async function yahooRate(code: Exclude<CurrencyCode, "USD">): Promise<number> {
  let lastError: unknown;
  for (const host of ["query1", "query2"]) {
    try {
      const data = await getJson(
        `https://${host}.finance.yahoo.com/v8/finance/chart/USD${code}%3DX?range=1d&interval=1d`,
        { "User-Agent": UA, Accept: "application/json" },
      );
      const price = Number(data?.chart?.result?.[0]?.meta?.regularMarketPrice);
      if (Number.isFinite(price) && price > 0) return price;
      lastError = new Error("yahoo empty");
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("yahoo");
}

async function backupRates(): Promise<Partial<Record<CurrencyCode, number>>> {
  const data = await getJson("https://open.er-api.com/v6/latest/USD", { Accept: "application/json" });
  const out: Partial<Record<CurrencyCode, number>> = {};
  for (const code of CURRENCY_CODES) {
    const value = Number(data?.rates?.[code]);
    if (Number.isFinite(value) && value > 0) out[code] = value;
  }
  return out;
}

export async function getFxRates(): Promise<FxPayload | null> {
  if (cache && Date.now() - cache.at < KEEP_MS) return cache.body;

  const rates: Partial<FxRates> = { USD: 1 };
  let usedBackup = false;
  await Promise.all(
    CURRENCY_CODES.filter((c): c is Exclude<CurrencyCode, "USD"> => c !== "USD").map(async (code) => {
      try {
        rates[code] = await yahooRate(code);
      } catch {
        /* the backup source fills this in below */
      }
    }),
  );

  if (CURRENCY_CODES.some((c) => rates[c] == null)) {
    try {
      const backup = await backupRates();
      for (const code of CURRENCY_CODES) {
        if (rates[code] == null && backup[code] != null) {
          rates[code] = backup[code];
          usedBackup = true;
        }
      }
    } catch {
      /* fall through to the last good set */
    }
  }

  if (CURRENCY_CODES.some((c) => rates[c] == null)) return cache?.body ?? null;

  const body: FxPayload = {
    base: "USD",
    rates: rates as FxRates,
    source: usedBackup ? "backup" : "yahoo",
    updatedAt: new Date().toISOString(),
  };
  cache = { at: Date.now(), body };
  return body;
}
