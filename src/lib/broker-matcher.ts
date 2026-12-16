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
  /** How many answered questions were a clear yes, out of `answered`. */
  matched: number;
  answered: number;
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
 * Turns the answers into two groups:
 *  - recommended: no clear "no" and either every answer is a clear yes, or the broker is one we
 *    feature (`ourChoice` in its data file, today VT Markets and PU Prime). Featured brokers
 *    come first.
 *  - solid: everything else that still matches 50% or more of the answers. Featured first.
 * A clear no on country or market always removes a broker. Unknown counts as "not a yes".
 */
export function matchBrokers(
  brokers: BrokerView[],
  answers: BrokerAnswers,
): { recommended: BrokerMatch[]; solid: BrokerMatch[] } {
  const recommended: BrokerMatch[] = [];
  const solid: BrokerMatch[] = [];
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
    const answered = checks.length;
    const matched = checks.filter((check) => check.state === "yes").length;
    const anyNo = checks.some((check) => check.state === "no");
    const featured = broker.ourChoice;
    const fitsAll = matched === answered;
    if (!fitsAll && matched * 2 < answered) continue;

    const lines: FitLine[] = checks.map((check) => ({
      text: check.state === "yes" ? check.yes : check.state === "no" ? check.no : check.unknown,
      state: check.state,
    }));
    const row: BrokerMatch = { broker, lines, fits: fitsAll, matched, answered };
    if (!anyNo && (fitsAll || featured)) recommended.push(row);
    else solid.push(row);
  }
  const order = (a: BrokerMatch, b: BrokerMatch) => {
    if (a.broker.ourChoice !== b.broker.ourChoice) return a.broker.ourChoice ? -1 : 1;
    if (a.broker.ourChoice) return compareRank(BROKER_RANK, a.broker, b.broker);
    return a.broker.name.localeCompare(b.broker.name);
  };
  recommended.sort(order);
  solid.sort(order);
  return { recommended, solid };
}
