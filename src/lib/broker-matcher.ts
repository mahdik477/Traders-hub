import { countryCheck, hasPlatform, type CountryCheck } from "./broker-suits";
import type { BrokerView } from "./broker-types";
import { BROKER_RANK, compareRank } from "./listing-order";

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

export type FitLine = { text: string; state: "yes" | "unknown" | "no" };

export type BrokerMatch = {
  broker: BrokerView;
  lines: FitLine[];
  /** True when every answered question was a clear yes. */
  fits: boolean;
  /** True when a featured broker is shown although some answers were a clear no. */
  partial: boolean;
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
  // "$100 or more" is only a floor: a broker with a lower minimum still works.
  if (broker.currency !== "USD") return "unknown";
  return "yes";
}

type Check = { state: CountryCheck; yes: string; unknown: string; no: string; soft: boolean };

/**
 * Turns the answers into three groups:
 *  - suggested: the brokers we feature (`ourChoice` in their data file, today VT Markets and
 *    PU Prime), always first. They are shown when they fit, when the facts are not published,
 *    and also when they miss a *minor* answer (deposit, platform, Islamic account) as long as
 *    they still match more than half of what was answered. A clear no on country or market
 *    always removes a broker, featured or not.
 *  - fits / unknown: everyone else, as before: a broker is dropped on any clear no, and the
 *    rest are alphabetical.
 */
export function matchBrokers(
  brokers: BrokerView[],
  answers: BrokerAnswers,
): { suggested: BrokerMatch[]; fits: BrokerMatch[]; unknown: BrokerMatch[] } {
  const suggested: BrokerMatch[] = [];
  const fits: BrokerMatch[] = [];
  const unknown: BrokerMatch[] = [];
  for (const broker of brokers) {
    const checks: Check[] = [];
    if (answers.country) {
      checks.push({
        state: countryCheck(broker, answers.country),
        yes: `The listing says this country is accepted (${answers.country}).`,
        unknown: `No published country list for ${answers.country}.`,
        no: `This country (${answers.country}) is not accepted.`,
        soft: false,
      });
    }
    if (answers.trade) {
      checks.push({
        state: tradeCheck(broker, answers.trade),
        yes: `Listed under ${answers.trade === "forex" ? "CFD or forex" : answers.trade}.`,
        unknown: "The market was not published.",
        no: `Not listed under ${answers.trade === "forex" ? "CFD or forex" : answers.trade}.`,
        soft: false,
      });
    }
    if (answers.deposit) {
      checks.push({
        state: depositCheck(broker, answers.deposit),
        yes:
          answers.deposit === "under-100"
            ? "Published minimum is $100 or less, or zero."
            : "Published minimum is within a deposit of $100 or more.",
        unknown: "Minimum deposit was not published in US dollars, so the $100 test was not applied.",
        no:
          answers.deposit === "under-100"
            ? "Published minimum is above $100."
            : "Published minimum is above $100.",
        soft: true,
      });
    }
    if (answers.platform && answers.platform !== "any") {
      const name = answers.platform === "mt5" ? "MetaTrader 5" : "TradingView";
      checks.push({
        state: broker.platforms.length === 0 ? "unknown" : hasPlatform(broker, answers.platform) ? "yes" : "no",
        yes: `${name} is on the platform list.`,
        unknown: "No platform list was published.",
        no: `${name} is not on the platform list.`,
        soft: true,
      });
    }
    if (answers.islamic === "yes") {
      checks.push({
        state: broker.islamicAccount == null ? "unknown" : broker.islamicAccount ? "yes" : "no",
        yes: "An Islamic account is published.",
        unknown: "The page did not say whether an Islamic account exists.",
        no: "No Islamic account is published.",
        soft: true,
      });
    }

    if (checks.some((check) => check.state === "no" && !check.soft)) continue;
    const softMisses = checks.filter((check) => check.state === "no").length;
    const featured = broker.ourChoice;
    // Featured brokers may miss minor answers while still matching most of them.
    if (softMisses > 0 && !(featured && softMisses * 2 < checks.length)) continue;

    const lines: FitLine[] = checks.map((check) => ({
      text: check.state === "yes" ? check.yes : check.state === "no" ? check.no : check.unknown,
      state: check.state,
    }));
    const row: BrokerMatch = {
      broker,
      lines,
      fits: checks.every((check) => check.state === "yes"),
      partial: softMisses > 0,
    };
    if (featured) suggested.push(row);
    else if (row.fits) fits.push(row);
    else unknown.push(row);
  }
  const byName = (a: BrokerMatch, b: BrokerMatch) => a.broker.name.localeCompare(b.broker.name);
  const closeness = (m: BrokerMatch) => (m.partial ? 2 : m.fits ? 0 : 1);
  suggested.sort((a, b) => closeness(a) - closeness(b) || compareRank(BROKER_RANK, a.broker, b.broker));
  fits.sort(byName);
  unknown.sort(byName);
  return { suggested, fits, unknown };
}
