import type { JSX } from "react";
import {
  CompassIcon,
  TrendUpIcon,
  CandleIcon,
  ClockIcon,
  WaveStructureIcon,
  CalculatorIcon,
  ScaleIcon,
  BrainIcon,
  ReceiptIcon,
} from "@/components/icons";

// The fixed "Learn" curriculum — 9 topics, each its own hand-written page
// (not data-driven like strategies/courses, since this is a linear course,
// not a filterable list of third-party listings). This file is the single
// source of order, nav, icon and one-line summary — the hub page and every
// topic's own prev/next footer both read from it.
export type LearnTopic = {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  readMinutes: number;
  icon: (p: { className?: string }) => JSX.Element;
};

export const LEARN_TOPICS: LearnTopic[] = [
  {
    slug: "markets-and-instruments",
    title: "Markets & Instruments",
    shortTitle: "Markets",
    summary: "What you can trade, from forex pairs to futures, and the words that come with each.",
    readMinutes: 7,
    icon: CompassIcon,
  },
  {
    slug: "orders-and-leverage",
    title: "Orders, Going Long & Short, and Leverage",
    shortTitle: "Orders & Leverage",
    summary: "How a trade gets placed: order types, buying versus selling short, leverage and margin.",
    readMinutes: 8,
    icon: TrendUpIcon,
  },
  {
    slug: "candlesticks-and-charts",
    title: "Reading Candlesticks & Charts",
    shortTitle: "Candlesticks",
    summary: "What one candle tells you, the main chart types, and six candle patterns to know first.",
    readMinutes: 9,
    icon: CandleIcon,
  },
  {
    slug: "timeframes-and-styles",
    title: "Timeframes & Trading Styles",
    shortTitle: "Timeframes & Styles",
    summary: "Scalping, day, swing and position trading, and which timeframe goes with which.",
    readMinutes: 7,
    icon: ClockIcon,
  },
  {
    slug: "technical-analysis-essentials",
    title: "Technical Analysis Essentials",
    shortTitle: "Technical Analysis",
    summary: "Trend, support and resistance, moving averages and the main indicators.",
    readMinutes: 9,
    icon: WaveStructureIcon,
  },
  {
    slug: "fundamental-analysis-and-metrics",
    title: "Fundamental Analysis & Key Metrics",
    shortTitle: "Fundamentals & Metrics",
    summary: "P/E, EPS and market cap for shares, and the news releases that move currencies.",
    readMinutes: 9,
    icon: CalculatorIcon,
  },
  {
    slug: "risk-management",
    title: "Risk Management",
    shortTitle: "Risk Management",
    summary: "How big a position to take, where to put the stop, and how to compare risk with reward.",
    readMinutes: 8,
    icon: ScaleIcon,
  },
  {
    slug: "trading-psychology",
    title: "Trading Psychology",
    shortTitle: "Psychology",
    summary: "FOMO, revenge trading and overconfidence: how they start and what helps.",
    readMinutes: 6,
    icon: BrainIcon,
  },
  {
    slug: "costs-fees-and-platforms",
    title: "Costs, Fees & Platforms",
    shortTitle: "Costs & Fees",
    summary: "Spreads, commissions, swap and slippage, and where to look them up before you sign up.",
    readMinutes: 7,
    icon: ReceiptIcon,
  },
];

export function getLearnTopic(slug: string): LearnTopic | undefined {
  return LEARN_TOPICS.find((t) => t.slug === slug);
}

export function learnTopicIndex(slug: string): number {
  return LEARN_TOPICS.findIndex((t) => t.slug === slug);
}
