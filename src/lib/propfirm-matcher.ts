// "Find my firm" logic: turn five plain answers into a list of firms whose
// published plans fit, with a short factual explanation for each. Pure
// functions, browser-safe.
//
// Not a score of trading results. Firms are grouped as Recommended (a plan fits every
// answer) and Solid fit (50% or more of the answers). Firms we have an affiliate link with
// come first inside each group, which the page and the disclaimer say; everyone else is
// alphabetical or by price. Every reason is a fact from the firm's data file, and nothing
// here uses reviews, pass rates or payouts.

import type { DrawdownKind, FirmView } from "./propfirm-types";
import { firmAvailability, type Availability } from "./countries";
import { defaultPlanFor, resolvePlan, ruleAmount, type PlanKey, type ResolvedPlan } from "./propfirm-compare";
import { money, moneyRound, sizeLabel } from "./format-money";

/** How to show and compare money. The page passes the visitor's chosen
 *  currency; the default leaves every price in the firm's own currency. */
export type MoneyContext = {
  /** The currency the visitor sees prices in. */
  code: string;
  /** Express an amount in USD (the unit the budget answer is stored in). */
  toUsd: (amount: number, from: string) => number;
  /** A ready-to-show price. */
  format: (amount: number, from: string) => string;
};

const OWN_CURRENCY: MoneyContext = {
  code: "USD",
  toUsd: (amount) => amount,
  format: (amount, from) => money(amount, from),
};

export type MatcherAnswers = {
  /** Max price per attempt (one month for subscriptions), in US dollars
   *  (converted from each firm's own currency to compare). "" = no limit. */
  budget: string;
  market: "" | "forex" | "futures" | "stocks";
  /** Account size in dollars, "" = any. */
  size: string;
  drawdown: "" | DrawdownKind;
  /** ISO country code, "" = skip. */
  country: string;
};

export const EMPTY_ANSWERS: MatcherAnswers = { budget: "", market: "", size: "", drawdown: "", country: "" };

export const DRAWDOWN_LABELS: Record<Exclude<DrawdownKind, "unknown">, string> = {
  static: "Static (fixed from the starting balance)",
  "eod-trailing": "End-of-day trailing",
  "intraday-trailing": "Intraday trailing",
  mixed: "Changes between evaluation and funded",
};

export const DRAWDOWN_SHORT: Record<DrawdownKind, string> = {
  static: "static",
  "eod-trailing": "end-of-day trailing",
  "intraday-trailing": "intraday trailing",
  mixed: "mixed",
  unknown: "not stated",
};

export type FirmMatch = {
  firm: FirmView;
  /** The cheapest plan that fits — what the explanation and links use. */
  plan: ResolvedPlan;
  /** How many plans (tier + size combinations) fit the answers. */
  fittingPlans: number;
  /** Facts that match the answers (and the plan itself). */
  reasons: string[];
  /** Answers this plan clearly misses. Empty for a full match. */
  misses: string[];
  availability: Availability | null;
  /** How many answered questions this firm clearly matches, out of `answered`. */
  matched: number;
  answered: number;
};

const QUERY_KEYS: Record<keyof MatcherAnswers, string> = {
  budget: "budget",
  market: "market",
  size: "size",
  drawdown: "drawdown",
  country: "country",
};

export function answersToQuery(a: MatcherAnswers): string {
  const params = new URLSearchParams();
  for (const key of Object.keys(QUERY_KEYS) as (keyof MatcherAnswers)[]) {
    if (a[key]) params.set(QUERY_KEYS[key], a[key]);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function answersFromQuery(params: { get(name: string): string | null }): MatcherAnswers {
  const a = { ...EMPTY_ANSWERS };
  for (const key of Object.keys(QUERY_KEYS) as (keyof MatcherAnswers)[]) {
    const v = params.get(QUERY_KEYS[key]) ?? "";
    (a as Record<string, string>)[key] = v;
  }
  if (a.market !== "forex" && a.market !== "futures" && a.market !== "stocks") a.market = "";
  if (!(a.drawdown in DRAWDOWN_LABELS)) a.drawdown = "";
  return a;
}

export function answeredCount(a: MatcherAnswers): number {
  return Object.values(a).filter(Boolean).length;
}

/** Every (tier, size) plan of a firm as a resolvable key. */
function allPlanKeys(firm: FirmView): PlanKey[] {
  const keys: PlanKey[] = [];
  for (const m of firm.markets)
    for (const c of m.challenges)
      for (const t of c.tiers)
        for (const a of t.accounts)
          keys.push({ firm: firm.id, market: m.market, challenge: c.key, tier: t.name, size: a.size });
  return keys;
}

type PlanCheck = { key: "market" | "size" | "budget" | "drawdown"; yes: boolean };

/** Yes / no for every answered question this plan can be tested on. */
function checkPlan(p: ResolvedPlan, a: MatcherAnswers, ctx: MoneyContext): PlanCheck[] {
  const checks: PlanCheck[] = [];
  if (a.market) checks.push({ key: "market", yes: p.market.market === a.market });
  if (a.size) checks.push({ key: "size", yes: p.account.size === Number(a.size) });
  if (a.budget) {
    const max = Number(a.budget);
    if (Number.isFinite(max)) {
      const price = p.account.lowestPrice;
      checks.push({ key: "budget", yes: price != null && ctx.toUsd(price, p.firm.currency) <= max });
    }
  }
  if (a.drawdown) checks.push({ key: "drawdown", yes: p.tier.drawdownKind === a.drawdown });
  return checks;
}

/**
 * Splits firms into two groups, the same way the broker quiz does:
 *  - recommended: has a plan that matches every answer, or is a firm we have an affiliate link
 *    with and has no clear miss. Affiliate firms come first, closest match first.
 *  - solid: still matches 50% or more of the answers. Affiliate firms first here too.
 * A firm that doesn't accept the visitor's country, or has no plan in the chosen market, is
 * always left out. Never a score of trading results, payouts or pass rates.
 */
export function matchFirms(
  firms: FirmView[],
  a: MatcherAnswers,
  sort: "name" | "price" = "name",
  ctx: MoneyContext = OWN_CURRENCY,
): { recommended: FirmMatch[]; solid: FirmMatch[] } {
  const recommended: FirmMatch[] = [];
  const solid: FirmMatch[] = [];
  const answered = answeredCount(a);
  for (const firm of firms) {
    const availability = a.country ? firmAvailability(firm.countries, a.country) : null;
    if (availability?.status === "restricted") continue;
    const countryYes = availability?.status === "available" ? 1 : 0;

    let best: { plan: ResolvedPlan; checks: PlanCheck[]; matched: number } | null = null;
    let fittingPlans = 0;
    for (const key of allPlanKeys(firm)) {
      const plan = resolvePlan(key, firms);
      if (!plan) continue;
      const checks = checkPlan(plan, a, ctx);
      if (checks.some((c) => c.key === "market" && !c.yes)) continue;
      const matched = checks.filter((c) => c.yes).length + countryYes;
      if (checks.every((c) => c.yes)) fittingPlans += 1;
      const cheaper =
        best != null &&
        matched === best.matched &&
        (plan.account.lowestPrice ?? Infinity) < (best.plan.account.lowestPrice ?? Infinity);
      if (best == null || matched > best.matched || cheaper) best = { plan, checks, matched };
    }
    if (!best) continue;

    const fitsAll = best.matched === answered;
    if (!fitsAll && best.matched * 2 < answered) continue;
    const anyNo = best.checks.some((c) => !c.yes);
    const missed = new Set(best.checks.filter((c) => !c.yes).map((c) => c.key));
    const row: FirmMatch = {
      firm,
      plan: best.plan,
      fittingPlans: Math.max(fittingPlans, 1),
      reasons: explain(best.plan, a, availability, ctx, missed),
      misses: missReasons(best.plan, a, ctx, missed),
      availability,
      matched: best.matched,
      answered,
    };
    if (!anyNo && (fitsAll || firm.affiliateLink != null)) recommended.push(row);
    else solid.push(row);
  }
  const byOrder = (x: FirmMatch, y: FirmMatch) => {
    const fx = x.firm.affiliateLink != null;
    const fy = y.firm.affiliateLink != null;
    if (fx !== fy) return fx ? -1 : 1;
    if (fx) return y.matched - x.matched || x.firm.name.localeCompare(y.firm.name);
    return sort === "price"
      ? priceInUsd(x, ctx) - priceInUsd(y, ctx) || x.firm.name.localeCompare(y.firm.name)
      : x.firm.name.localeCompare(y.firm.name);
  };
  recommended.sort(byOrder);
  solid.sort(byOrder);
  return { recommended, solid };
}

function priceInUsd(m: FirmMatch, ctx: MoneyContext): number {
  const price = m.plan.account.lowestPrice;
  return price == null ? Infinity : ctx.toUsd(price, m.firm.currency);
}

/** Plain-English lines for the answers this plan clearly misses. */
function missReasons(p: ResolvedPlan, a: MatcherAnswers, ctx: MoneyContext, missed: Set<string>): string[] {
  const out: string[] = [];
  if (missed.has("size")) out.push(`Not the account size you picked (this one is ${sizeLabel(p.account.size, p.firm.currency)}).`);
  if (missed.has("budget")) {
    const price = p.account.lowestPrice;
    out.push(
      price == null
        ? "The firm's page doesn't show a price we could compare with your budget."
        : `Above your ${ctx.format(Number(a.budget), "USD")} budget (${ctx.format(price, p.firm.currency)}).`,
    );
  }
  if (missed.has("drawdown")) {
    const dd = p.tier.rules.drawdownType;
    out.push(`Drawdown type is ${dd ? `"${dd}"` : "not stated"}, not the type you picked.`);
  }
  return out;
}

/** Plain-English facts about this plan: one line per answer it matches, plus the loss limits. */
function explain(
  p: ResolvedPlan,
  a: MatcherAnswers,
  availability: Availability | null,
  ctx: MoneyContext,
  missed: Set<string>,
): string[] {
  const cur = p.firm.currency;
  const price = p.account.lowestPrice;
  const period = p.tier.billing === "monthly" ? " a month" : "";
  const planName = `${p.challenge.label}${p.challenge.tiers.length > 1 ? ` · ${p.tier.name}` : ""}`;
  const reasons: string[] = [];

  reasons.push(
    `${p.market.market === "forex" ? "Forex" : p.market.market === "stocks" ? "Stocks" : "Futures"} ${planName}, ${sizeLabel(p.account.size, cur)} account${
      price != null ? ` — ${ctx.format(price, cur)}${period}` : ""
    }${p.account.promoPrice != null ? ` with the current promo (full price ${ctx.format(p.account.standardPrice!, cur)})` : ""}.`,
  );
  if (a.budget && price != null && !missed.has("budget")) {
    reasons.push(`That's within your ${ctx.format(Number(a.budget), "USD")} budget${period ? " per month" : ""}.`);
  }
  const daily = ruleAmount(p, "dailyLoss");
  const max = ruleAmount(p, "maxLoss");
  const parts: string[] = [];
  if (typeof daily === "number") parts.push(`${moneyRound(daily, cur)} in a day`);
  else if (daily === "none") parts.push("no daily loss limit");
  if (typeof max === "number") parts.push(`${moneyRound(max, cur)} in total`);
  if (parts.length) reasons.push(`Loss limits on this size: ${parts.join(", ")}.`);

  const dd = p.tier.rules.drawdownType;
  if (a.drawdown && !missed.has("drawdown")) {
    reasons.push(`Drawdown type matches: the firm describes it as "${dd}".`);
  } else if (dd && !a.drawdown) {
    reasons.push(`Drawdown type: ${dd}.`);
  }
  if (availability) reasons.push(availability.reason + (p.firm.countries?.lastChecked ? ` (country list checked ${p.firm.countries.lastChecked}).` : ""));
  return reasons;
}

/** The sizes that exist anywhere in the data for the chosen market — so the
 *  size question only offers real options. */
export function sizeOptions(firms: FirmView[], market: MatcherAnswers["market"]): number[] {
  const sizes = new Set<number>();
  for (const f of firms)
    for (const m of f.markets)
      if (!market || m.market === market)
        for (const c of m.challenges) for (const t of c.tiers) for (const acc of t.accounts) sizes.add(acc.size);
  return [...sizes].sort((x, y) => x - y);
}

export { defaultPlanFor };
