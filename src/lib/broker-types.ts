// Types shared by the broker data loader (server) and the directory/detail
// pages (may render on the client). Keep this file free of Node-only imports.

import type { PricingTier, TrustpilotRating } from "./course-types";

/**
 * Which Brokers tab a listing belongs on. CFD holds the retail brokers.
 * Crypto holds instant swaps. Stock brokers stay empty until a real listing exists.
 */
export type BrokerCategory = "cfd" | "stocks" | "crypto";

export const BROKER_CATEGORY_ORDER: BrokerCategory[] = ["cfd", "stocks", "crypto"];

export const BROKER_CATEGORY_LABELS: Record<BrokerCategory, string> = {
  cfd: "CFD brokers",
  stocks: "Stock brokers",
  crypto: "Crypto exchanges",
};

/** Singular label for one row, such as the homepage preview. */
export const BROKER_CATEGORY_ITEM_LABELS: Record<BrokerCategory, string> = {
  cfd: "CFD broker",
  stocks: "Stock broker",
  crypto: "Crypto exchange",
};

/**
 * Canonical page for each tab. CFD lives at /brokers. The other two are
 * their own addresses so a tab can be shared. /brokers?type=stocks and
 * /brokers/cfd redirect to these (see src/proxy.ts).
 */
export const BROKER_CATEGORY_PATHS: Record<BrokerCategory, string> = {
  cfd: "/brokers",
  stocks: "/brokers/stocks",
  crypto: "/brokers/crypto",
};

export const BROKER_CATEGORY_DESCRIPTIONS: Record<BrokerCategory, string> = {
  cfd: "CFD and forex brokers. A figure is shown only when that broker publishes it. We do not score trading results.",
  stocks: "Stock brokers for trading your own capital. A figure is shown only when that broker publishes it. We do not score trading results.",
  crypto: "Crypto exchanges and instant swaps. They are not CFD accounts, and we do not score trading results.",
};

/** Route segments that are tabs, not broker pages. A listing id must not use one. */
export const BROKER_RESERVED_IDS = ["cfd", "stocks", "crypto"] as const;

export function isBrokerCategory(value: string | null | undefined): value is BrokerCategory {
  return value === "cfd" || value === "stocks" || value === "crypto";
}

// What you can trade through the broker — used for the directory filter.
export type BrokerMarket =
  | "stocks"
  | "options"
  | "futures"
  | "forex"
  | "bonds"
  | "funds"
  | "crypto"
  | "cfds";

export const BROKER_MARKET_LABELS: Record<BrokerMarket, string> = {
  stocks: "Stocks & ETFs",
  options: "Options",
  futures: "Futures",
  forex: "Forex",
  bonds: "Bonds",
  funds: "Funds",
  crypto: "Crypto",
  cfds: "CFDs",
};

/** One regulator the broker is licensed by, through one of its companies.
 *  Big brokers have several — which one a client gets depends on where they
 *  live. */
/** Named in the directory rules. Anything else stays untagged rather than guessed. */
export type RegulatorTier = "tier-1" | "offshore";

export type BrokerRegulator = {
  /** Short name, e.g. "FCA". Used for the directory filter. */
  regulator: string;
  /** ISO 3166-1 alpha-2, e.g. "GB". */
  country: string;
  /** The broker's company that holds this licence, e.g. "Interactive
   *  Brokers (U.K.) Limited". Null if we couldn't confirm it. */
  entity: string | null;
  /** Licence or register number, only when the page or register showed it. */
  licenceNumber: string | null;
  /** Link to the regulator's own register entry. Null when we did not find one. */
  registerUrl: string | null;
  /**
   * tier-1 or offshore from the named lists. Null when the regulator is not
   * on either list.
   */
  tier: RegulatorTier | null;
};

export type SpreadKind = "from" | "typical";

export type GoldSpread = {
  value: number;
  /** "usd" is the unit the page printed. It is not assumed to be per lot. */
  unit: "usd" | "pips";
  kind: SpreadKind;
};

/** One line in a costs/fees table, e.g. "IBKR Pro — Fixed: $0.005 per share". */
export type CostRow = {
  label: string;
  value: string;
  /** Minimums, caps and what's charged on top — in plain English. */
  note: string | null;
};

/** A group of cost rows for one market, e.g. "US stocks & ETFs". */
export type CostGroup = {
  title: string;
  rows: CostRow[];
};

export type LeverageRow = {
  market: string;
  value: string;
  note: string | null;
};

/** Interest charged on borrowed money, by loan size — one column per
 *  account plan, since plans often have different rates. */
export type MarginRates = {
  columns: string[];
  rows: { tier: string; values: string[] }[];
  note: string | null;
};

export type BrokerView = {
  /** Also the page address: /brokers/<id>. */
  id: string;
  name: string;
  /** Which tab this listing appears on. */
  category: BrokerCategory;
  /** Path under /public. Null falls back to a lettermark. */
  logo: string | null;
  logoBg: "white" | "dark";
  tagline: string | null;
  about: string | null;
  founded: number | null;
  headquarters: string | null;
  /** Plain number in `currency`. Null = not stated by the broker. */
  minDeposit: number | null;
  /**
   * Replaces the deposit figure on cards and the detail page when there is
   * no account deposit to show, e.g. "No account deposit".
   */
  depositLabel: string | null;
  /** An instant crypto swap, not an account you fund and keep open. */
  spotSwap: boolean;
  currency: string;
  markets: BrokerMarket[];
  regulators: BrokerRegulator[];
  regulatorsNote: string | null;
  /** A company registration, when the broker does not publish a conduct licence. */
  companyRegistration: string | null;
  platforms: string[];
  /** Account plans/types, shown as clickable cards like course pricing. */
  plans: PricingTier[];
  costs: CostGroup[];
  costsNote: string | null;
  leverage: LeverageRow[];
  /** One line for cards and the compare table. Null falls back to the first leverage row. */
  leverageSummary: string | null;
  /** Always shown with the leverage table. Leverage magnifies losses. */
  leverageNote: string;
  marginRates: MarginRates | null;
  otherFees: CostRow[];
  trustpilot: TrustpilotRating | null;
  /**
   * A published offer, in our own words. Null if we did not see one.
   * The page always adds a line that offers change and must be checked
   * on the broker's site.
   */
  promotions: string | null;
  website: string | null;
  /**
   * Featured listing. Shown as one Recommended badge, the same badge an
   * affiliate link gets. Not a score of trading results.
   */
  ourChoice: boolean;
  /**
   * Slot in the default name sort, after every Recommended broker.
   * 2 means second when one broker is already Recommended. Not a badge.
   */
  directoryPin: number | null;
  /**
   * The only place an affiliate URL goes. Null until the owner supplies one.
   * Visit buttons use affiliateLink, then website. Swap this field later
   * and every outbound button for the broker updates.
   */
  affiliateLink: string | null;
  /** Account currencies the broker lists. Empty when the page did not list them. */
  baseCurrencies: string[];
  /** True only when the broker's page says AED is an account or deposit currency. */
  aedAvailable: boolean | null;
  /** The company the broker says a UAE resident would sign up with. */
  uaeEntity: string | null;
  /** A UAE licence name the broker states, such as VARA or DFSA. */
  uaeLicence: string | null;
  /** ISO codes. Null when the broker did not publish a list. */
  countriesAccepted: string[] | null;
  /** ISO codes. Null when the broker did not publish a list. */
  countriesExcluded: string[] | null;
  /**
   * How the lists should be read.
   * signup-form: the registration form's country dropdown. Countries on it are accepted. Countries off it are not.
   * regulated-entity: a local licence that onboards that country's residents. Only the named countries are a yes. Others stay unknown.
   * accepted-list: a published "countries we serve" list. Countries off it are not accepted.
   * restricted-list: a complete "countries we do not accept" list. Every other country is accepted.
   * null: nothing published. Unknown is not a yes.
   */
  countryBasis: "signup-form" | "regulated-entity" | "accepted-list" | "restricted-list" | null;
  demoAccount: boolean | null;
  copyTrading: boolean | null;
  mobileApp: boolean | null;
  islamicAccount: boolean | null;
  islamicConditions: string | null;
  negativeBalanceProtection: boolean | null;
  /** True or false only when the broker states it. Null when the page is silent. */
  openToUae: boolean | null;
  /** EUR/USD spread in pips, when the broker published a number. */
  eurusdSpreadPips: { value: number; kind: SpreadKind } | null;
  /** Commission in US dollars for one standard lot, one side. */
  commissionPerLotSideUsd: number | null;
  goldSpread: GoldSpread | null;
  /**
   * US dollars for one standard EUR/USD lot, round trip.
   * Spread in pips times 10, plus the per-side commission counted twice.
   * Null unless both numbers were published.
   */
  allInEurusd: number | null;
  /** Short published stock-commission line. Not a calculated $500 cost. */
  stockCommission: string | null;
  fractionalShares: boolean | null;
  spotMakerFee: string | null;
  spotTakerFee: string | null;
  futuresOffered: boolean | null;
  p2p: boolean | null;
  staking: boolean | null;
  proofOfReservesUrl: string | null;
};

/** Low cost on gold is unused until a per-lot figure is published. The page states the rule. */
export const LOW_GOLD_COST_USD = 20;

const TIER1 = /FCA|FINANCIAL CONDUCT|ASIC|AUSTRALIAN SECURITIES|CYSEC|CYPRUS SECURITIES|FINRA|\bSEC\b|SECURITIES AND EXCHANGE|MAS\b|MONETARY AUTHORITY OF SINGAPORE|DFSA|DUBAI FINANCIAL SERVICES|FSRA|ADGM|\bSCA\b|SECURITIES AND COMMODITIES|VARA/;

/** Tier from the regulator name and country. Unknown names stay null. */
export function regulatorTier(name: string, country: string): RegulatorTier | null {
  const label = name.toUpperCase();
  if (TIER1.test(label)) {
    if ((/\bSEC\b|SECURITIES AND EXCHANGE/.test(label) && country && country !== "US")) return null;
    if (/\bSCA\b|SECURITIES AND COMMODITIES/.test(label) && country && country !== "AE") return null;
    return "tier-1";
  }
  if (country === "SC" && /FSA|SEYCHELLES/.test(label)) return "offshore";
  if (country === "MU" && /FSC|MAURITIUS/.test(label)) return "offshore";
  if (country === "VU" || country === "VC") return "offshore";
  return null;
}

/** One Recommended badge. An affiliate link or the featured flag is enough. */
export function brokerIsRecommended(broker: {
  affiliateLink: string | null;
  ourChoice: boolean;
}): boolean {
  return broker.affiliateLink != null || broker.ourChoice;
}

/** The single outbound URL for a broker. Affiliate link wins once it exists. */
export function brokerOutboundUrl(broker: {
  affiliateLink: string | null;
  website: string | null;
}): string | null {
  return broker.affiliateLink ?? broker.website;
}

/** The deposit line on cards and the detail page. A written label wins over the number. */
export function shownDeposit(broker: {
  minDeposit: number | null;
  currency: string;
  depositLabel: string | null;
}): string {
  return broker.depositLabel ?? formatDeposit(broker.minDeposit, broker.currency) ?? "Varies";
}

/** "$0", "$2,000" — in the broker's own currency, no conversion. */
export function formatDeposit(amount: number | null, currency: string): string | null {
  if (amount == null) return null;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
