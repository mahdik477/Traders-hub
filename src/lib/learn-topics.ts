// The fixed "Learn" curriculum — 9 topics, each its own hand-written page
// (not data-driven like strategies/courses, since this is a linear course,
// not a filterable list of third-party listings). This file is the single
// source of order, nav and one-line summary — the hub page and every
// topic's own prev/next footer both read from it.
export type LearnTopic = {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  readMinutes: number;
};

export const LEARN_TOPICS: LearnTopic[] = [
  {
    slug: "markets-and-instruments",
    title: "Markets & Instruments",
    shortTitle: "Markets",
    summary: "What you can actually trade — forex pairs, stocks, indices, commodities, crypto and futures — and the vocabulary that comes with each.",
    readMinutes: 7,
  },
  {
    slug: "orders-and-leverage",
    title: "Orders, Going Long & Short, and Leverage",
    shortTitle: "Orders & Leverage",
    summary: "How a trade actually gets placed — order types, buying vs. selling short, and what leverage and margin really mean.",
    readMinutes: 8,
  },
  {
    slug: "candlesticks-and-charts",
    title: "Reading Candlesticks & Charts",
    shortTitle: "Candlesticks",
    summary: "What a candlestick is actually showing you, the main chart types, and the handful of candle patterns worth knowing first.",
    readMinutes: 9,
  },
  {
    slug: "timeframes-and-styles",
    title: "Timeframes & Trading Styles",
    shortTitle: "Timeframes & Styles",
    summary: "Scalping, day trading, swing trading, position trading — what separates them, and why the timeframe you watch has to match the style you're using.",
    readMinutes: 7,
  },
  {
    slug: "technical-analysis-essentials",
    title: "Technical Analysis Essentials",
    shortTitle: "Technical Analysis",
    summary: "Trend, support and resistance, moving averages, and a map of the indicator families — with links to try each one live.",
    readMinutes: 9,
  },
  {
    slug: "fundamental-analysis-and-metrics",
    title: "Fundamental Analysis & Key Metrics",
    shortTitle: "Fundamentals & Metrics",
    summary: "The company numbers people actually look at — P/E, EPS, market cap — plus the macro releases that move currencies.",
    readMinutes: 9,
  },
  {
    slug: "risk-management",
    title: "Risk Management",
    shortTitle: "Risk Management",
    summary: "Position sizing, stop-losses, and risk-to-reward — the unglamorous part that decides whether a trader lasts long enough to get good.",
    readMinutes: 8,
  },
  {
    slug: "trading-psychology",
    title: "Trading Psychology",
    shortTitle: "Psychology",
    summary: "FOMO, revenge trading, overconfidence — the mental traps that break a perfectly good plan, and what actually helps.",
    readMinutes: 6,
  },
  {
    slug: "costs-fees-and-platforms",
    title: "Costs, Fees & Platforms",
    shortTitle: "Costs & Fees",
    summary: "Spreads, commissions, swap and slippage — the costs that quietly eat into every trade, and where to actually check them.",
    readMinutes: 7,
  },
];

export function getLearnTopic(slug: string): LearnTopic | undefined {
  return LEARN_TOPICS.find((t) => t.slug === slug);
}

export function learnTopicIndex(slug: string): number {
  return LEARN_TOPICS.findIndex((t) => t.slug === slug);
}
