import { hasAed, isVara } from "@/lib/broker-suits";
import type { BrokerView } from "@/lib/broker-types";

export type ExchangeAnswers = {
  country: "" | "AE" | "other";
  aed: "" | "yes" | "no";
  style: "" | "hold" | "active" | "futures";
  method: "" | "card" | "bank";
  app: "" | "yes" | "no";
};

export const EMPTY_EXCHANGE_ANSWERS: ExchangeAnswers = {
  country: "",
  aed: "",
  style: "",
  method: "",
  app: "",
};

export type ExchangeLine = { text: string; state: "yes" | "unknown" };

export type ExchangeMatch = {
  broker: BrokerView;
  lines: ExchangeLine[];
  fits: boolean;
  /** Shown when a UAE licence is named. Not a ranking. */
  licenceReason: string | null;
};

function licensed(broker: BrokerView): string | null {
  const names = broker.regulators
    .filter((r) => r.country === "AE" && /VARA|DFSA|FSRA|ADGM|SCA/i.test(r.regulator))
    .map((r) => r.regulator);
  if (broker.uaeLicence && /VARA|DFSA|FSRA|ADGM|SCA/i.test(broker.uaeLicence)) {
    for (const part of broker.uaeLicence.split(",")) {
      const name = part.trim();
      if (name && !names.includes(name)) names.push(name);
    }
  }
  if (isVara(broker) && !names.some((name) => /VARA/i.test(name))) names.push("VARA");
  return names.length ? names.join(", ") : null;
}

export function matchExchanges(brokers: BrokerView[], answers: ExchangeAnswers): { fits: ExchangeMatch[]; unknown: ExchangeMatch[] } {
  const crypto = brokers.filter((broker) => broker.category === "crypto");
  const fits: ExchangeMatch[] = [];
  const unknown: ExchangeMatch[] = [];
  for (const broker of crypto) {
    const checks: { state: "yes" | "no" | "unknown"; yes: string; unknown: string }[] = [];
    if (answers.aed === "yes") {
      const state = hasAed(broker) ? "yes" : broker.aedAvailable === false ? "no" : "unknown";
      checks.push({
        state,
        yes: "The listing names AED.",
        unknown: "The listing does not say whether AED deposits exist.",
      });
    }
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
    const licence = answers.country === "AE" ? licensed(broker) : null;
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
      licenceReason: licence ? `UAE licence named on the listing: ${licence}. Shown first for that reason, not as a ranking.` : null,
    };
    if (row.fits) fits.push(row);
    else unknown.push(row);
  }
  const byName = (a: ExchangeMatch, b: ExchangeMatch) => a.broker.name.localeCompare(b.broker.name);
  fits.sort((a, b) => {
    if (answers.country === "AE" && Boolean(a.licenceReason) !== Boolean(b.licenceReason)) {
      return a.licenceReason ? -1 : 1;
    }
    return byName(a, b);
  });
  unknown.sort(byName);
  return { fits, unknown };
}

/** Trading-fee slice of a 500 USD buy, only when the taker fee is a published percent. */
export function takerFeeOn(amountUsd: number, fee: string | null): number | null {
  if (!fee) return null;
  const match = fee.match(/([\d.]+)\s*%/);
  if (!match) return null;
  const percent = Number(match[1]);
  if (!Number.isFinite(percent)) return null;
  return Math.round(amountUsd * (percent / 100) * 100) / 100;
}
