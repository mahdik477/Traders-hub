import { LOW_GOLD_COST_USD, type BrokerView } from "./broker-types";

export type BrokerSuit = {
  id: string;
  label: string;
};

/** Tags come only from published fields. Nothing here is typed in by hand per broker. */
export function brokerSuits(broker: BrokerView): BrokerSuit[] {
  const suits: BrokerSuit[] = [];
  if (isLowDeposit(broker)) suits.push({ id: "low-deposit", label: "Low deposit" });
  if (broker.islamicAccount === true) suits.push({ id: "islamic", label: "Islamic account" });
  if (hasPlatform(broker, "tradingview")) suits.push({ id: "tradingview", label: "TradingView" });
  if (hasPlatform(broker, "mt5")) suits.push({ id: "mt5", label: "MT5" });
  if (broker.regulators.some((r) => r.tier === "tier-1")) suits.push({ id: "tier-1", label: "Tier-1 regulated" });
  if (broker.copyTrading === true) suits.push({ id: "copy", label: "Copy trading" });
  if (broker.fractionalShares === true) suits.push({ id: "fractional", label: "Fractional shares" });
  return suits.filter((suit) => suit.label);
}

export function isLowDeposit(broker: BrokerView): boolean {
  if (broker.minDeposit == null) return false;
  if (broker.minDeposit === 0) return true;
  return broker.currency === "USD" && broker.minDeposit <= 100;
}

export function hasPlatform(broker: BrokerView, id: "mt4" | "mt5" | "tradingview" | "ctrader"): boolean {
  const names = broker.platforms.join(" ").toLowerCase();
  if (!names) return false;
  if (id === "mt5") return /metatrader 5|\bmt5\b/.test(names);
  if (id === "mt4") return /metatrader 4|\bmt4\b/.test(names);
  if (id === "tradingview") return names.includes("tradingview");
  return names.includes("ctrader");
}

export type CountryCheck = "yes" | "no" | "unknown";

/** Yes, no, or unknown. Unknown is not treated as a match. */
export function countryCheck(broker: BrokerView, code: string): CountryCheck {
  if (broker.countriesExcluded?.includes(code)) return "no";
  if (broker.countriesAccepted?.includes(code)) return "yes";
  if (broker.countryBasis === "signup-form" || broker.countryBasis === "accepted-list") return "no";
  if (broker.countryBasis === "restricted-list") return "yes";
  if (code === "AE" && broker.openToUae === true) return "yes";
  if (code === "AE" && broker.openToUae === false) return "no";
  return "unknown";
}

export const PLATFORM_FILTERS: { id: "mt4" | "mt5" | "tradingview" | "ctrader"; label: string }[] = [
  { id: "mt4", label: "MetaTrader 4" },
  { id: "mt5", label: "MetaTrader 5" },
  { id: "tradingview", label: "TradingView" },
  { id: "ctrader", label: "cTrader" },
];

export const COUNTRY_FILTERS: { code: string; label: string }[] = [
  { code: "AU", label: "Australia" },
  { code: "CA", label: "Canada" },
  { code: "IN", label: "India" },
  { code: "NG", label: "Nigeria" },
  { code: "PK", label: "Pakistan" },
  { code: "SA", label: "Saudi Arabia" },
  { code: "ZA", label: "South Africa" },
  { code: "AE", label: "United Arab Emirates" },
  { code: "GB", label: "United Kingdom" },
  { code: "US", label: "United States" },
];

export { LOW_GOLD_COST_USD };
