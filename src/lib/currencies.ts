// The currencies a visitor can switch prices into. USD comes first because
// most firms price in it. Shared by the server (rates) and the browser
// (the picker and the formatting).

export const CURRENCIES = [
  { code: "USD", name: "US dollar" },
  { code: "GBP", name: "British pound" },
  { code: "EUR", name: "Euro" },
  { code: "AED", name: "Dirham" },
  { code: "AUD", name: "Australian dollar" },
  { code: "CAD", name: "Canadian dollar" },
  { code: "JPY", name: "Japanese yen" },
  { code: "CNY", name: "Chinese yuan" },
  { code: "INR", name: "Indian rupee" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

export const CURRENCY_CODES: CurrencyCode[] = CURRENCIES.map((c) => c.code);

export function isCurrencyCode(value: unknown): value is CurrencyCode {
  return typeof value === "string" && (CURRENCY_CODES as string[]).includes(value);
}

/** Units of each currency that one US dollar buys (so USD is always 1). */
export type FxRates = Record<CurrencyCode, number>;

export type FxPayload = {
  base: "USD";
  rates: FxRates;
  /** Where the numbers came from. */
  source: "yahoo" | "backup";
  /** ISO time the rates were fetched. */
  updatedAt: string;
};
