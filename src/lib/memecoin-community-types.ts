// Types for the meme-coin community directory. Shared by the server loader
// and the browser filters. Keep this file free of Node-only imports.

export type MemePlatform = "telegram" | "reddit";

export type MemeKind = "discussion" | "calls" | "official-coin" | "chain-community" | "news";

export type MemeChain = "solana" | "ethereum" | "base" | "bnb" | "ton" | "multi";

export type MemePrice = "free" | "paid" | "free-and-vip";

export type MemeRedFlag =
  | "paid-promotions"
  | "pump-language"
  | "dm-admin"
  | "referral-heavy"
  | "new-account";

export const MEME_PLATFORM_LABELS: Record<MemePlatform, string> = {
  telegram: "Telegram",
  reddit: "Reddit",
};

export const MEME_PLATFORM_ORDER: MemePlatform[] = ["telegram", "reddit"];

export const MEME_KIND_LABELS: Record<MemeKind, string> = {
  discussion: "Discussion",
  calls: "Calls",
  "official-coin": "Official coin",
  "chain-community": "Chain",
  news: "News",
};

export const MEME_KIND_ORDER: MemeKind[] = [
  "discussion",
  "calls",
  "official-coin",
  "chain-community",
  "news",
];

export const MEME_CHAIN_LABELS: Record<MemeChain, string> = {
  solana: "Solana",
  ethereum: "Ethereum",
  base: "Base",
  bnb: "BNB Chain",
  ton: "TON",
  multi: "Several chains",
};

export const MEME_CHAIN_ORDER: MemeChain[] = ["solana", "ethereum", "base", "bnb", "ton", "multi"];

export const MEME_PRICE_LABELS: Record<MemePrice, string> = {
  free: "Free",
  paid: "Paid",
  "free-and-vip": "Free + paid VIP",
};

export const MEME_PRICE_ORDER: MemePrice[] = ["free", "paid", "free-and-vip"];

export const MEME_RED_FLAG_ORDER: MemeRedFlag[] = [
  "paid-promotions",
  "pump-language",
  "dm-admin",
  "referral-heavy",
  "new-account",
];

export const MEME_RED_FLAG_LABELS: Record<MemeRedFlag, string> = {
  "paid-promotions": "Paid posts",
  "pump-language": "Hype language",
  "dm-admin": "Messages an admin",
  "referral-heavy": "Referral links",
  "new-account": "New community",
};

/** Short explanation shown when a chip is tapped. Facts only, not a score. */
export const MEME_RED_FLAG_DETAILS: Record<MemeRedFlag, string> = {
  "paid-promotions": "The community's own page says that some posts are paid or sponsored.",
  "pump-language": "Recent posts use hype such as 100x, or tell people to buy before it is too late.",
  "dm-admin": "Posts tell people to message an admin directly.",
  "referral-heavy": "Most of the recent posts push a sign-up or a bot referral link.",
  "new-account": "The community was created less than three months before we checked it.",
};

export type MemeCommunityView = {
  slug: string;
  name: string;
  platform: MemePlatform;
  kind: MemeKind;
  description: string;
  chains: MemeChain[];
  coins: string[];
  price: MemePrice;
  priceLabel: string;
  /** The count text as shown on the platform, or null when none was published. */
  memberCount: string | null;
  /**
   * Number used only to order the list. An exact integer when the platform
   * printed one. When the platform printed an abbreviation such as "144K",
   * this is that abbreviation read as a number so the sort has an order.
   * It is never shown on the page.
   */
  memberSortValue: number | null;
  memberCountAsOf: string | null;
  language: string | null;
  postsPerDay: string | null;
  redFlags: MemeRedFlag[];
  /** The only outbound address. Join uses this and nothing else. */
  url: string | null;
  logo: string | null;
  checkedOn: string | null;
  /** ISO time of the newest public post we could read. */
  lastPublicPost: string | null;
  rank: number;
};

/** "2026-12-14" → "14 Dec 2026". Null when the value is missing or not a date. */
export function formatCommunityDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const day = iso.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const [year, month, date] = day.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const name = months[(month ?? 0) - 1];
  if (!name || !year || !date) return null;
  return `${date} ${name} ${year}`;
}
