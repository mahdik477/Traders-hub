"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { isCurrencyCode, type CurrencyCode, type FxPayload, type FxRates } from "@/lib/currencies";

// The visitor's chosen display currency, remembered in this browser only
// (nothing is sent anywhere, no account needed). Prices are stored in each
// firm's own currency; this layer converts them for display at live rates.
// If rates haven't loaded (or can't), prices simply stay in the firm's own
// currency rather than showing a guess.

const STORAGE_KEY = "tradox_currency";
const EVENT = "tradox:currency";
const DEFAULT: CurrencyCode = "USD";

function readChoice(): CurrencyCode {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isCurrencyCode(stored) ? stored : DEFAULT;
  } catch {
    return choiceFallback;
  }
}

// Used when localStorage is blocked: remember the choice for this visit only.
let choiceFallback: CurrencyCode = DEFAULT;

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

type FormatOptions = {
  /** Whole units only, however small the amount. */
  whole?: boolean;
};

type CurrencyContextValue = {
  /** The currency the visitor picked. */
  code: CurrencyCode;
  setCode: (code: CurrencyCode) => void;
  /** Null until the live rates arrive (or if they can't be fetched). */
  rates: FxRates | null;
  updatedAt: string | null;
  /** True when a price in `from` is shown in a different currency. */
  converts: (from: string) => boolean;
  /** An amount in `from`, expressed in the chosen currency (unchanged if it can't be converted). */
  toChosen: (amount: number, from: string) => number;
  /** An amount in `from`, expressed in `to` (unchanged if it can't be converted). */
  convert: (amount: number, from: string, to: string) => number;
  /** A ready-to-show price. Converted if possible, otherwise in `from`. */
  format: (amount: number, from: string, options?: FormatOptions) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

function currencyText(value: number, currency: string, fractionDigits: { min: number; max: number }): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: fractionDigits.min,
      maximumFractionDigits: fractionDigits.max,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(fractionDigits.max)}`;
  }
}

export default function CurrencyProvider({ children }: { children: ReactNode }) {
  const code = useSyncExternalStore(subscribe, readChoice, () => DEFAULT);
  const [fx, setFx] = useState<FxPayload | null>(null);

  useEffect(() => {
    let ignore = false;
    fetch("/api/fx-rates")
      .then((response) => (response.ok ? (response.json() as Promise<FxPayload>) : null))
      .then((body) => {
        if (!ignore && body?.rates) setFx(body);
      })
      .catch(() => {
        /* prices stay in each firm's own currency */
      });
    return () => {
      ignore = true;
    };
  }, []);

  const setCode = useCallback((next: CurrencyCode) => {
    choiceFallback = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* remembered for this visit only */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);

  const value = useMemo<CurrencyContextValue>(() => {
    const rates = fx?.rates ?? null;
    const canConvert = (from: string) =>
      rates != null && from !== code && (rates as Record<string, number>)[from] != null;
    const table = rates as Record<string, number> | null;
    const convert = (amount: number, from: string, to: string) =>
      table && from !== to && table[from] != null && table[to] != null ? (amount / table[from]) * table[to] : amount;
    const toChosen = (amount: number, from: string) => (canConvert(from) ? convert(amount, from, code) : amount);
    return {
      code,
      setCode,
      rates,
      updatedAt: fx?.updatedAt ?? null,
      converts: canConvert,
      toChosen,
      convert,
      format: (amount, from, options = {}) => {
        if (!canConvert(from)) {
          return currencyText(amount, from, { min: Number.isInteger(amount) ? 0 : 2, max: 2 });
        }
        const converted = toChosen(amount, from);
        const whole = options.whole || converted >= 100;
        return currencyText(converted, code, whole ? { min: 0, max: 0 } : { min: Number.isInteger(Math.round(converted * 100) / 100) ? 0 : 2, max: 2 });
      },
    };
  }, [code, fx, setCode]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside <CurrencyProvider>");
  return ctx;
}
