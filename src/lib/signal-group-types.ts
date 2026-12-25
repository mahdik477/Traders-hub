// Types shared by the signal-group loader (server) and the directory
// (client). Keep this file free of Node-only imports.

export type SignalMarket =
  | "gold"
  | "forex-majors"
  | "forex-minors"
  | "indices"
  | "crypto"
  | "oil"
  | "stocks-options";

export type SignalStyle = "scalping" | "day-trading" | "swing";

export type SignalPrice = "free" | "paid" | "free-and-vip";

export type SignalExtra = "education" | "copy-trading" | "prop-firm";

export const SIGNAL_MARKET_LABELS: Record<SignalMarket, string> = {
  gold: "Gold (XAUUSD)",
  "forex-majors": "Forex majors",
  "forex-minors": "Forex minors & exotics",
  indices: "Indices",
  crypto: "Crypto",
  oil: "Oil & commodities",
  "stocks-options": "Stocks & options",
};

/** Order of the market chips. "All" is added in the directory. */
export const SIGNAL_MARKET_ORDER: SignalMarket[] = [
  "gold",
  "forex-majors",
  "forex-minors",
  "indices",
  "crypto",
  "oil",
  "stocks-options",
];

export const SIGNAL_STYLE_LABELS: Record<SignalStyle, string> = {
  scalping: "Scalping",
  "day-trading": "Day trading",
  swing: "Swing",
};

export const SIGNAL_STYLE_ORDER: SignalStyle[] = ["scalping", "day-trading", "swing"];

export const SIGNAL_PRICE_LABELS: Record<SignalPrice, string> = {
  free: "Free",
  paid: "Paid",
  "free-and-vip": "Free + paid VIP",
};

/** Chips on the directory. "paid" stays a valid listing value, but no group is paid-only, so it is not a filter. */
export const SIGNAL_PRICE_ORDER: SignalPrice[] = ["free", "free-and-vip"];

export const SIGNAL_EXTRA_LABELS: Record<SignalExtra, string> = {
  education: "Education included",
  "copy-trading": "Copy trading or auto-execution",
  "prop-firm": "Prop-firm friendly",
};

export const SIGNAL_EXTRA_ORDER: SignalExtra[] = ["education", "copy-trading", "prop-firm"];

export type SignalGroupView = {
  slug: string;
  name: string;
  description: string;
  markets: SignalMarket[];
  price: SignalPrice;
  /** Words we print for the price, e.g. "Free" or "Free + paid VIP · $99/mo". */
  priceLabel: string;
  /** Approximate snapshot, e.g. "12.4K members". Null when no count was published. */
  memberCount: string | null;
  /** YYYY-MM-DD the member count was read. Null when there is no count. */
  memberCountAsOf: string | null;
  language: string;
  /** Empty when the listing did not state a style. */
  styles: SignalStyle[];
  /** Null when the listing did not state how often it posts calls. */
  signalsPerDay: string | null;
  extras: SignalExtra[];
  /**
   * The only outbound address. Join uses this and nothing else.
   * Null hides the button.
   */
  telegramUrl: string | null;
  logo: string | null;
  /** YYYY-MM-DD the listing was last checked. Null when the file has no date. */
  checkedOn: string | null;
  /** Lower numbers are listed first. */
  rank: number;
  /** Featured listing. Recommended groups stay first and show the site badge. */
  recommended: boolean;
  /** Optional callout on the card and detail page. Null when the listing has none. */
  depositBonusNote: string | null;
  /** How we are connected to this group. Always shown, never behind a tap. */
  partnerNote: string | null;
};

/** Build-time order only. The page itself uses randomSignalOrder (signal-group-order.ts). */
export function compareSignalGroupsListed(a: SignalGroupView, b: SignalGroupView): number {
  if (a.recommended !== b.recommended) return a.recommended ? -1 : 1;
  return a.rank - b.rank || a.name.localeCompare(b.name);
}

/** "2026-10-27" → "27 Oct 2026". Null when the value is missing or not a date. */
export function formatSignalDate(iso: string | null | undefined): string | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [year, month, day] = iso.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const name = months[(month ?? 0) - 1];
  if (!name || !year || !day) return null;
  return `${day} ${name} ${year}`;
}
