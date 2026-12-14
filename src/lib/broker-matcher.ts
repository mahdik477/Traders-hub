import { countryCheck, hasPlatform, type CountryCheck } from "./broker-suits";
import type { BrokerView } from "./broker-types";

export type TradeChoice = "" | "forex" | "stocks" | "crypto";
export type DepositChoice = "" | "under-100" | "100-plus";
export type PlatformChoice = "" | "mt5" | "tradingview" | "any";
export type YesNo = "" | "yes" | "no";

export type BrokerAnswers = {
  country: string;
  trade: TradeChoice;
  deposit: DepositChoice;
  platform: PlatformChoice;
  islamic: YesNo;
};

export const EMPTY_BROKER_ANSWERS: BrokerAnswers = {
  country: "",
  trade: "",
  deposit: "",
  platform: "",
  islamic: "",
};

export type FitLine = { text: string; state: "yes" | "unknown" };

export type BrokerMatch = {
  broker: BrokerView;
  lines: FitLine[];
  /** True when every answered question was a clear yes. */
  fits: boolean;
};

export function brokerAnswersFromQuery(params: { get(name: string): string | null }): BrokerAnswers {
  const trade = params.get("trade");
  const deposit = params.get("deposit");
  const platform = params.get("platform");
  const islamic = params.get("islamic");
  return {
    country: /^[A-Z]{2}$/.test(params.get("country") ?? "") ? (params.get("country") as string) : "",
    trade: trade === "forex" || trade === "stocks" || trade === "crypto" ? trade : "",
    deposit: deposit === "under-100" || deposit === "100-plus" ? deposit : "",
    platform: platform === "mt5" || platform === "tradingview" || platform === "any" ? platform : "",
    islamic: islamic === "yes" || islamic === "no" ? islamic : "",
  };
}

export function brokerAnswersToQuery(answers: BrokerAnswers): string {
  const params = new URLSearchParams();
  if (answers.country) params.set("country", answers.country);
  if (answers.trade) params.set("trade", answers.trade);
  if (answers.deposit) params.set("deposit", answers.deposit);
  if (answers.platform) params.set("platform", answers.platform);
  if (answers.islamic) params.set("islamic", answers.islamic);
  return params.toString();
}

function tradeCheck(broker: BrokerView, trade: TradeChoice): CountryCheck {
  if (!trade) return "yes";
  if (trade === "forex") {
    if (broker.category === "cfd" || broker.markets.includes("forex") || broker.markets.includes("cfds")) return "yes";
    return "no";
  }
  if (trade === "stocks") {
    if (broker.category === "stocks" || broker.markets.includes("stocks")) return "yes";
    return "no";
  }
  if (broker.category === "crypto" || broker.markets.includes("crypto")) return "yes";
  return "no";
}

function depositCheck(broker: BrokerView, deposit: DepositChoice): CountryCheck {
  if (!deposit) return "yes";
  if (broker.minDeposit == null) return "unknown";
  if (deposit === "under-100") {
    if (broker.minDeposit === 0) return "yes";
    if (broker.currency !== "USD") return "unknown";
    return broker.minDeposit <= 100 ? "yes" : "no";
  }
  if (broker.currency !== "USD") return "unknown";
  return broker.minDeposit >= 100 ? "yes" : "no";
}

export function matchBrokers(brokers: BrokerView[], answers: BrokerAnswers): { fits: BrokerMatch[]; unknown: BrokerMatch[] } {
  const fits: BrokerMatch[] = [];
  const unknown: BrokerMatch[] = [];
  for (const broker of brokers) {
    const checks: { state: CountryCheck; yes: string; unknown: string }[] = [];
    if (answers.country) {
      const state = countryCheck(broker, answers.country);
      checks.push({
        state,
        yes: `The listing says this country is accepted (${answers.country}).`,
        unknown: `No published country list for ${answers.country}.`,
      });
    }
    if (answers.trade) {
      const state = tradeCheck(broker, answers.trade);
      checks.push({
        state,
        yes: `Listed under ${answers.trade === "forex" ? "CFD or forex" : answers.trade}.`,
        unknown: "The market was not published.",
      });
    }
    if (answers.deposit) {
      const state = depositCheck(broker, answers.deposit);
      checks.push({
        state,
        yes:
          answers.deposit === "under-100"
            ? "Published minimum is $100 or less, or zero."
            : "Published minimum is $100 or more.",
        unknown: "Minimum deposit was not published in US dollars, so the $100 test was not applied.",
      });
    }
    if (answers.platform && answers.platform !== "any") {
      const state = broker.platforms.length === 0 ? "unknown" : hasPlatform(broker, answers.platform) ? "yes" : "no";
      checks.push({
        state,
        yes: `${answers.platform === "mt5" ? "MetaTrader 5" : "TradingView"} is on the platform list.`,
        unknown: "No platform list was published.",
      });
    }
    if (answers.islamic === "yes") {
      const state = broker.islamicAccount == null ? "unknown" : broker.islamicAccount ? "yes" : "no";
      checks.push({
        state,
        yes: "An Islamic account is published.",
        unknown: "The page did not say whether an Islamic account exists.",
      });
    }
    if (checks.some((check) => check.state === "no")) continue;
    const lines: FitLine[] = checks.map((check) => ({
      text: check.state === "yes" ? check.yes : check.unknown,
      state: check.state === "yes" ? "yes" : "unknown",
    }));
    const row = { broker, lines, fits: checks.every((check) => check.state === "yes") };
    if (row.fits) fits.push(row);
    else unknown.push(row);
  }
  const byName = (a: BrokerMatch, b: BrokerMatch) => a.broker.name.localeCompare(b.broker.name);
  fits.sort(byName);
  unknown.sort(byName);
  return { fits, unknown };
}

