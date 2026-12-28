import type { BrokerView } from "@/lib/broker-types";

export type ExchangeAnswers = {
  style: "" | "hold" | "active" | "futures";
  method: "" | "card" | "bank";
  app: "" | "yes" | "no";
};

export const EMPTY_EXCHANGE_ANSWERS: ExchangeAnswers = {
  style: "",
  method: "",
  app: "",
};

export type ExchangeLine = { text: string; state: "yes" | "unknown" };

export type ExchangeMatch = {
  broker: BrokerView;
  lines: ExchangeLine[];
  fits: boolean;
};

export function matchExchanges(brokers: BrokerView[], answers: ExchangeAnswers): { fits: ExchangeMatch[]; unknown: ExchangeMatch[] } {
  const crypto = brokers.filter((broker) => broker.category === "crypto");
  const fits: ExchangeMatch[] = [];
  const unknown: ExchangeMatch[] = [];
  for (const broker of crypto) {
    const checks: { state: "yes" | "no" | "unknown"; yes: string; unknown: string }[] = [];
    if (answers.style === "futures") {
      const state = broker.futuresOffered == null ? "unknown" : broker.futuresOffered ? "yes" : "no";
      checks.push({
        state,
        yes: "Futures are published as offered.",
        unknown: "The listing does not say whether futures are offered.",
      });
    }
    if (answers.style === "active" || answers.style === "hold") {
      checks.push({
        state: "yes",
        yes: answers.style === "hold" ? "A spot exchange can be used to buy and hold." : "A spot exchange can be used for active trading.",
        unknown: "",
      });
    }
    if (answers.app === "yes") {
      const state = broker.mobileApp == null ? "unknown" : broker.mobileApp ? "yes" : "no";
      checks.push({
        state,
        yes: "A mobile app is published.",
        unknown: "The listing does not say whether there is a mobile app.",
      });
    }
    if (answers.method) {
      checks.push({
        state: "unknown",
        yes: "",
        unknown: `Card and bank deposit fees were not published, so ${answers.method === "card" ? "card" : "bank"} is not checked.`,
      });
    }
    if (checks.some((check) => check.state === "no")) continue;
    const lines: ExchangeLine[] = checks
      .filter((check) => check.state !== "no")
      .map((check) => ({
        text: check.state === "yes" ? check.yes : check.unknown,
        state: check.state === "yes" ? "yes" : "unknown",
      }));
    const row: ExchangeMatch = {
      broker,
      lines,
      fits: checks.every((check) => check.state === "yes"),
    };
    if (row.fits) fits.push(row);
    else unknown.push(row);
  }
  const byName = (a: ExchangeMatch, b: ExchangeMatch) => a.broker.name.localeCompare(b.broker.name);
  fits.sort(byName);
  unknown.sort(byName);
  return { fits, unknown };
}
