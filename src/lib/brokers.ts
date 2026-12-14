// Loads every `brokers-data-*.json` file in the project root, the same way
// courses.ts loads course files. To add a broker, drop a new
// `brokers-data-<name>.json` file next to the others and redeploy — no code
// changes needed.
//
// Files are read at build time, so the published page is static and the
// server never reads them at runtime (hence the turbopackIgnore hints below).

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  BROKER_RESERVED_IDS,
  isBrokerCategory,
  regulatorTier,
  type BrokerCategory,
  type BrokerMarket,
  type BrokerView,
  type GoldSpread,
  type SpreadKind,
} from "./broker-types";

type RawRow = { label: string; value: string; note?: string | null };

type RawFile = {
  broker: {
    id: string;
    name: string;
    category?: BrokerCategory | null;
    logo?: string | null;
    logo_bg?: "white" | "dark" | null;
    tagline?: string | null;
    about?: string | null;
    founded?: number | null;
    headquarters?: string | null;
    min_deposit?: number | null;
    deposit_label?: string | null;
    spot_swap?: boolean | null;
    currency?: string | null;
    markets?: BrokerMarket[];
    regulators?: {
      regulator: string;
      country: string;
      entity?: string | null;
      licence_number?: string | null;
      register_url?: string | null;
    }[];
    base_currencies?: string[] | null;
    aed_available?: boolean | null;
    uae_entity?: string | null;
    uae_licence?: string | null;
    countries_accepted?: string[] | null;
    countries_excluded?: string[] | null;
    accepted_countries?: string[] | null;
    restricted_countries?: string[] | null;
    country_basis?: "signup-form" | "regulated-entity" | "accepted-list" | "restricted-list" | null;
    demo_account?: boolean | null;
    copy_trading?: boolean | null;
    mobile_app?: boolean | null;
    islamic_account?: boolean | null;
    islamic_conditions?: string | null;
    negative_balance_protection?: boolean | null;
    open_to_uae?: boolean | null;
    eurusd_spread_pips?: number | null;
    eurusd_spread_kind?: SpreadKind | null;
    commission_per_lot_side_usd?: number | null;
    gold_spread?: GoldSpread | null;
    stock_commission?: string | null;
    fractional_shares?: boolean | null;
    spot_maker_fee?: string | null;
    spot_taker_fee?: string | null;
    futures_offered?: boolean | null;
    p2p?: boolean | null;
    staking?: boolean | null;
    proof_of_reserves_url?: string | null;
    regulators_note?: string | null;
    company_registration?: string | null;
    platforms?: string[];
    plans?: {
      name: string;
      price: string;
      billing_note?: string | null;
      highlight?: string | null;
      link?: string | null;
    }[];
    costs?: { title: string; rows: RawRow[] }[];
    costs_note?: string | null;
    leverage?: { market: string; value: string; note?: string | null }[];
    leverage_summary?: string | null;
    leverage_note?: string | null;
    promotions?: string | null;
    margin_rates?: {
      columns: string[];
      rows: { tier: string; values: string[] }[];
      note?: string | null;
    } | null;
    other_fees?: RawRow[];
    trustpilot?: {
      rating: number;
      review_count?: number | null;
      url?: string | null;
      label?: string | null;
    } | null;
    website?: string | null;
    affiliate_link?: string | null;
    /** Featured listing. Only brokers set to true are pinned and badged. */
    our_choice?: boolean | null;
    /** Default name-sort slot after Recommended. Not a badge. */
    directory_pin?: number | null;
  };
};

const DATA_FILE_PATTERN = /^brokers-data-.+\.json$/i;

const DEFAULT_LEVERAGE_NOTE =
  "Leverage makes losses bigger as well as gains, and you can lose more than you deposited.";

function loadBrokers(): BrokerView[] {
  const dir = process.cwd();
  const files = readdirSync(/*turbopackIgnore: true*/ dir)
    .filter((f) => DATA_FILE_PATTERN.test(f))
    .sort();

  const brokers = files.map((file) => {
    let data: RawFile;
    try {
      data = JSON.parse(readFileSync(path.join(/*turbopackIgnore: true*/ dir, file), "utf-8"));
    } catch (err) {
      throw new Error(`Could not read broker data file "${file}": ${err}`);
    }
    if (!data?.broker?.id || !data.broker.name) {
      throw new Error(`Broker data file "${file}" is missing "broker.id" or "broker.name".`);
    }
    if (!/^[a-z0-9-]+$/.test(data.broker.id)) {
      throw new Error(
        `Broker data file "${file}": "id" must use only lowercase letters, numbers and dashes.`,
      );
    }
    if ((BROKER_RESERVED_IDS as readonly string[]).includes(data.broker.id)) {
      throw new Error(
        `Broker data file "${file}": "id" "${data.broker.id}" is reserved for a Brokers tab.`,
      );
    }
    return buildBroker(data.broker, file);
  });

  const ids = brokers.map((b) => b.id);
  const duplicate = ids.find((id, i) => ids.indexOf(id) !== i);
  if (duplicate) throw new Error(`Two broker data files use the id "${duplicate}".`);
  return brokers;
}

function buildRow(r: RawRow) {
  return { label: r.label, value: r.value, note: r.note || null };
}

function buildBroker(b: RawFile["broker"], file: string): BrokerView {
  if (!isBrokerCategory(b.category)) {
    throw new Error(
      `Broker data file "${file}": "category" must be "cfd", "stocks" or "crypto".`,
    );
  }
  return {
    id: b.id,
    name: b.name,
    category: b.category,
    logo: b.logo || null,
    logoBg: b.logo_bg === "dark" ? "dark" : "white",
    tagline: b.tagline || null,
    about: b.about || null,
    founded: b.founded ?? null,
    headquarters: b.headquarters || null,
    minDeposit: b.min_deposit ?? null,
    depositLabel: b.deposit_label?.trim() || null,
    spotSwap: b.spot_swap === true,
    currency: b.currency || "USD",
    markets: b.markets ?? [],
    regulators: (b.regulators ?? []).map((r) => ({
      regulator: r.regulator,
      country: r.country,
      entity: r.entity || null,
      licenceNumber: r.licence_number?.trim() || null,
      registerUrl: safeLink(r.register_url),
      tier: regulatorTier(r.regulator, r.country),
    })),
    regulatorsNote: b.regulators_note || null,
    companyRegistration: b.company_registration || null,
    platforms: b.platforms ?? [],
    plans: (b.plans ?? []).map((p) => ({
      name: p.name,
      price: p.price,
      billingNote: p.billing_note ?? null,
      highlight: p.highlight ?? null,
      link: safeLink(p.link),
    })),
    costs: (b.costs ?? []).map((g) => ({ title: g.title, rows: g.rows.map(buildRow) })),
    costsNote: b.costs_note || null,
    leverage: (b.leverage ?? []).map((l) => ({ market: l.market, value: l.value, note: l.note || null })),
    leverageSummary: b.leverage_summary || null,
    leverageNote: b.leverage_note || DEFAULT_LEVERAGE_NOTE,
    marginRates: b.margin_rates
      ? {
          columns: b.margin_rates.columns,
          rows: b.margin_rates.rows,
          note: b.margin_rates.note || null,
        }
      : null,
    otherFees: (b.other_fees ?? []).map(buildRow),
    trustpilot: b.trustpilot
      ? {
          rating: b.trustpilot.rating,
          reviewCount: b.trustpilot.review_count ?? null,
          url: safeLink(b.trustpilot.url),
          label: b.trustpilot.label || null,
        }
      : null,
    promotions: b.promotions || null,
    website: safeLink(b.website),
    affiliateLink: safeLink(b.affiliate_link),
    ourChoice: b.our_choice === true,
    directoryPin: Number.isInteger(b.directory_pin) && (b.directory_pin as number) > 0 ? (b.directory_pin as number) : null,
    baseCurrencies: (b.base_currencies ?? []).map((code) => code.trim().toUpperCase()).filter(Boolean),
    aedAvailable: boolOrNull(b.aed_available),
    uaeEntity: b.uae_entity?.trim() || null,
    uaeLicence: b.uae_licence?.trim() || null,
    countriesAccepted: codeList(b.accepted_countries ?? b.countries_accepted),
    countriesExcluded: codeList(b.restricted_countries ?? b.countries_excluded),
    countryBasis:
      b.country_basis === "signup-form" ||
      b.country_basis === "regulated-entity" ||
      b.country_basis === "accepted-list" ||
      b.country_basis === "restricted-list"
        ? b.country_basis
        : null,
    demoAccount: boolOrNull(b.demo_account),
    copyTrading: boolOrNull(b.copy_trading),
    mobileApp: boolOrNull(b.mobile_app),
    islamicAccount: boolOrNull(b.islamic_account),
    islamicConditions: b.islamic_conditions?.trim() || null,
    negativeBalanceProtection: boolOrNull(b.negative_balance_protection),
    openToUae: boolOrNull(b.open_to_uae),
    eurusdSpreadPips: spreadPips(b.eurusd_spread_pips, b.eurusd_spread_kind),
    commissionPerLotSideUsd: numberOrNull(b.commission_per_lot_side_usd),
    goldSpread: b.gold_spread && Number.isFinite(b.gold_spread.value) ? b.gold_spread : null,
    allInEurusd: allInEurusd(b.eurusd_spread_pips, b.commission_per_lot_side_usd),
    stockCommission: b.stock_commission?.trim() || null,
    fractionalShares: boolOrNull(b.fractional_shares),
    spotMakerFee: b.spot_maker_fee?.trim() || null,
    spotTakerFee: b.spot_taker_fee?.trim() || null,
    futuresOffered: boolOrNull(b.futures_offered),
    p2p: boolOrNull(b.p2p),
    staking: boolOrNull(b.staking),
    proofOfReservesUrl: safeLink(b.proof_of_reserves_url),
  };
}

function boolOrNull(value: boolean | null | undefined): boolean | null {
  return value === true || value === false ? value : null;
}

function numberOrNull(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function codeList(value: string[] | null | undefined): string[] | null {
  if (value == null) return null;
  const codes = value.map((code) => code.trim().toUpperCase()).filter((code) => /^[A-Z]{2}$/.test(code));
  return codes;
}

function spreadPips(value: number | null | undefined, kind: SpreadKind | null | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return { value, kind: kind === "typical" ? "typical" as const : "from" as const };
}

/** One standard lot, round trip. One pip is 10 US dollars. Commission is counted twice. */
function allInEurusd(spread: number | null | undefined, commission: number | null | undefined): number | null {
  if (typeof spread !== "number" || typeof commission !== "number") return null;
  if (!Number.isFinite(spread) || !Number.isFinite(commission)) return null;
  return Math.round((spread * 10 + commission * 2) * 100) / 100;
}

export { brokerOutboundUrl } from "./broker-types";

// Only allow normal web links, so a typo in a data file can't produce a
// harmful link (e.g. "javascript:...") — same guard as courses.ts.
function safeLink(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}

// Read once when the module loads (build time for a static page).
export const brokers: BrokerView[] = loadBrokers();

export function getBroker(id: string): BrokerView | undefined {
  return brokers.find((b) => b.id === id);
}
