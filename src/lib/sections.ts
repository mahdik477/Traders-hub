// The site's main sections. The header menu, homepage cards and "coming soon"
// pages all read from this list, so a section only needs to be added here once.

export type SectionStatus = "live" | "next-up" | "coming-soon";

export type Section = {
  slug: string;
  title: string;
  summary: string;
  status: SectionStatus;
};

export const SITE_NAME = "Tola";

export const sections: Section[] = [
  {
    slug: "learn",
    title: "Learn",
    summary:
      "A 9-part intro to trading from the ground up: markets, orders, candlesticks, timeframes, technical and fundamental analysis, risk management, psychology, and costs. Free, no account needed.",
    status: "live",
  },
  {
    slug: "funded-accounts",
    title: "Prop Firms",
    summary:
      "Compare prop firms side by side: fees, account sizes, drawdown rules, profit splits, platforms and evaluation steps.",
    status: "live",
  },
  {
    slug: "courses",
    title: "Courses",
    summary:
      "Browse trading education courses by topic, format and price.",
    status: "live",
  },
  {
    slug: "signal-groups",
    title: "Signal Groups",
    summary:
      "Telegram signal groups you can filter by market, trading style, price and language. A directory, not a recommendation.",
    status: "live",
  },
  {
    slug: "brokers",
    title: "Brokers",
    summary:
      "CFD brokers, stock brokers and crypto exchanges, with their published fees, minimum deposits and regulators.",
    status: "live",
  },
  {
    slug: "crypto",
    title: "Crypto",
    summary:
      "What the major coins and meme coins are, with public prices. Not a recommendation to buy.",
    status: "live",
  },
  {
    slug: "tools",
    title: "Tools",
    summary:
      "Charting, indicators, backtesting, scanners, automation, trade copiers, trading VPS hosting and hardware wallets, with prices copied from each tool's own site when we could confirm them.",
    status: "live",
  },
  {
    slug: "strategies",
    title: "Strategies",
    summary:
      "58 trading strategies explained step by step, each with a practice chart and a short quiz.",
    status: "live",
  },
];

export function getSection(slug: string): Section {
  const section = sections.find((s) => s.slug === slug);
  if (!section) throw new Error(`Unknown section: ${slug}`);
  return section;
}
