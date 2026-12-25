import type { Metadata } from "next";
import InteractiveStrategyPage from "@/components/InteractiveStrategyPage";
import { strategies } from "@/lib/strategies";
import { strategyMetadata } from "@/lib/strategy-metadata";

export const dynamicParams = false;

// Every free- and intermediate-tier strategy now has its own literal
// route (a one-off interactive page with a live simulator + a quiz, see
// e.g. src/app/strategies/moving-average-crossover/page.tsx) which
// Next.js resolves ahead of this dynamic one for that exact path —
// excluded here too so there's only ever one static page generated for
// each of these slugs.
const INTERACTIVE_SLUGS = [
  // Free tier
  "moving-average-crossover",
  "support-and-resistance",
  "trendline-trading",
  "rsi-overbought-oversold",
  "macd-signal-line-crossover",
  "bollinger-band-basics",
  "range-breakout",
  "candlestick-reversal-basics",
  "fibonacci-retracement-basics",
  "basic-chart-patterns",
  // Intermediate tier
  "rsi-divergence",
  "macd-divergence",
  "stochastic-oscillator",
  "cci-strategies",
  "williams-percent-r",
  "momentum-rate-of-change",
  "relative-strength-rotation",
  "on-balance-volume",
  "adx-dmi-trend-strength",
  "supertrend",
  "parabolic-sar",
  "heikin-ashi-trend",
  "atr-volatility-breakout",
  "keltner-channel-pullback",
  "ma-pullback-continuation",
  "pivot-points",
  "vwap-reversion-trend",
  "opening-range-breakout",
  "gap-fill-gap-and-go",
  "inside-bar-nr7",
  "dow-theory",
  "supply-and-demand-zones",
  "head-and-shoulders",
  "flags-pennants-wedges",
  "cup-and-handle",
  "multi-timeframe-analysis",
  "trading-styles-scalp-day-swing-position",
  // Advanced tier
  "wyckoff-method",
  "volume-spread-analysis",
  "market-profile",
  "volume-profile",
  "order-flow-footprint-charts",
  "anchored-vwap",
  "ict-smart-money-concepts",
  "elliott-wave-theory",
  "harmonic-patterns",
  "gann-methods",
  "fibonacci-confluence",
  "cycle-analysis",
  "ichimoku-advanced",
  "renko-kagi-point-figure",
  "turtle-trading-donchian",
  "time-series-momentum",
  "connors-rsi-2",
  "elder-triple-screen",
  "ttm-squeeze",
  "pairs-trading-stat-arb",
  "intermarket-analysis",
];

export function generateStaticParams() {
  return strategies.filter((s) => !INTERACTIVE_SLUGS.includes(s.slug)).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/strategies/[slug]">): Promise<Metadata> {
  return strategyMetadata((await params).slug);
}

// A strategy without its own page yet gets the shared shell, minus the
// practice chart and quiz.
export default async function StrategyPage({ params }: PageProps<"/strategies/[slug]">) {
  return <InteractiveStrategyPage slug={(await params).slug} />;
}
