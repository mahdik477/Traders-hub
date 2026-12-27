import type { StrategyCategory } from "@/lib/strategy-types";
import type { Tone } from "./tones";
import styles from "./blocks.module.css";

/** One colour per strategy style, the same on the filter blocks, the cards and the page header. */
export const STRATEGY_TONES: Record<StrategyCategory, Tone> = {
  trend_following: "gold",
  mean_reversion: "umber",
  breakout: "ochre",
  price_action: "ivory",
  momentum: "bronze",
  volume_order_flow: "sand",
  market_structure: "stone",
  quantitative: "ink",
};

// What each strategy looks for, drawn on a 320 x 120 sheet. Shapes only: no
// real prices and no result.
type Mark =
  | { price: string }
  | { second: string }
  | { dash: string }
  | { area: string }
  /** x y w h; … */
  | { bars: string }
  | { pops: string }
  | { zone: string }
  /** x y; … */
  | { dots: string }
  /** x high top bottom low u|d; … */
  | { candles: string }
  /** x y text; … */
  | { text: string };

const levels = (...ys: number[]): Mark => ({ dash: ys.map((y) => `M0 ${y}H320`).join("") });

const DRAWINGS: Record<string, Mark[]> = {
  "moving-average-crossover": [
    { second: "M0 90C60 92 110 84 160 66S270 36 320 30" },
    { price: "M0 108C70 114 120 98 154 68S230 14 320 8" },
    { dots: "154 68" },
  ],
  "support-and-resistance": [levels(20, 100), { price: "M0 70L30 42L55 62L95 22L130 72L155 58L185 98L220 50L245 62L285 22L320 60" }],
  "trendline-trading": [{ dash: "M0 114L320 34" }, { price: "M0 92L40 102L80 56L130 80L175 36L230 55L280 12L320 26" }, { dots: "40 103;130 81;230 56" }],
  "rsi-overbought-oversold": [levels(32, 88), { price: "M0 60C30 60 40 10 72 10S125 110 162 110S214 12 242 12S270 40 282 64" }, { text: "296 26 70;296 108 30" }],
  "macd-signal-line-crossover": [
    { bars: "8 88 14 10;32 88 14 18;56 88 14 22;80 88 14 14;104 88 14 5;128 82 14 6;152 72 14 16;176 64 14 24;200 60 14 28;224 64 14 24;248 72 14 16;272 80 14 8" },
    { second: "M0 30C50 40 80 58 125 52S220 24 320 16" },
    { price: "M0 40C40 62 80 70 125 52S210 2 320 12" },
  ],
  "bollinger-band-basics": [
    { second: "M0 40C60 44 90 50 130 42S230 6 320 14M0 88C60 82 90 74 130 82S230 116 320 104" },
    { price: "M0 66L30 48L60 78L95 52L130 72L170 34L205 88L240 30L280 72L320 52" },
  ],
  "range-breakout": [levels(44, 100), { price: "M0 80L30 48L65 96L105 48L140 94L180 50L210 78L250 18L275 34L320 6" }],
  "candlestick-reversal-basics": [
    { candles: "12 4 12 44 52 d;58 22 32 62 70 d;104 42 50 84 92 d;150 78 78 88 118 u;196 40 48 90 96 u;242 24 32 58 66 u;288 6 14 40 48 u" },
  ],
  "fibonacci-retracement-basics": [
    { dash: "M0 10H262M0 48H262M0 60H262M0 72H262M0 110H262" },
    { price: "M0 110L130 10L200 66L250 26" },
    { text: "272 15 0%;272 47 38.2;272 65 50;272 83 61.8;272 115 100%" },
  ],
  "basic-chart-patterns": [{ dash: "M20 72H320" }, { price: "M0 112L75 18L125 70L180 18L245 88L270 76L320 114" }, { dots: "75 18;180 18" }],
  "wyckoff-method": [{ dash: "M40 36H260M40 84H260" }, { price: "M0 6L45 82L75 40L110 80L145 38L185 108L215 58L240 72L265 30L290 42L320 8" }, { dots: "185 108" }],
  "volume-spread-analysis": [
    { candles: "12 30 36 60 66 d;58 24 30 52 60 u;104 12 18 62 70 d;150 34 40 52 60 u;196 28 34 48 54 u;242 10 16 42 50 u;288 6 12 24 32 u" },
    { bars: "12 100 24 20;58 104 24 16;104 78 24 42;150 108 24 12;196 104 24 16;242 90 24 30;288 100 24 20" },
  ],
  "market-profile": [{ text: "60 16 A;60 35 A B C;60 54 A B C D E F;60 73 A B C D E F G H;60 92 B C D E F;60 111 D E" }, { dash: "M40 0V120" }],
  "volume-profile": [
    { price: "M0 96L25 60L45 78L75 30L100 58L125 44L150 66" },
    { bars: "250 4 70 14;214 22 106 14;232 58 88 14;260 76 60 14;280 94 40 14" },
    { pops: "176 40 144 14" },
  ],
  "order-flow-footprint-charts": [
    { pops: "168 30 90 26" },
    { dash: "M160 0V120" },
    { text: "96 22 12;180 22 18;96 50 25;180 50 64;96 78 31;180 78 22;96 106 40;180 106 9" },
  ],
  "anchored-vwap": [{ price: "M0 30L45 104L80 68L110 84L150 44L185 66L230 30L265 50L320 12" }, { second: "M45 104C110 84 190 70 320 42" }, { dots: "45 104" }],
  "ict-smart-money-concepts": [{ zone: "120 48 200 26" }, { candles: "50 66 74 100 108 u;110 14 22 90 96 u;170 6 12 40 48 u;226 22 30 60 66 d;282 4 12 52 58 u" }],
  "elliott-wave-theory": [{ price: "M0 112L52 72L82 92L162 28L196 54L252 14L320 66" }, { text: "46 60 1;78 114 2;156 20 3;192 76 4;264 16 5" }],
  "harmonic-patterns": [{ dash: "M14 104L152 68L292 86M92 18L218 34" }, { price: "M14 104L92 18L152 68L218 34L292 86" }, { text: "2 92 X;86 12 A;146 90 B;214 28 C;298 100 D" }],
  "gann-methods": [{ second: "M0 118L60 0M0 118L320 58M0 118L320 88" }, { dash: "M0 118L320 24" }, { price: "M0 118L150 0" }, { text: "160 16 1x1;286 50 1x2" }],
  "fibonacci-confluence": [{ zone: "0 62 320 20" }, levels(24, 66, 72, 78, 106), { price: "M0 104L110 10L190 72L235 40L255 52L320 16" }],
  "cycle-analysis": [{ dash: "M40 0V120M120 0V120M200 0V120M280 0V120" }, { price: "M0 20C15 20 25 104 40 104S65 18 80 18S105 104 120 104S145 18 160 18S185 104 200 104S225 18 240 18S265 104 280 104S305 20 320 20" }],
  "ichimoku-advanced": [
    { area: "M0 76C60 80 100 96 150 84S260 58 320 46V74C260 82 210 104 150 106S50 104 0 108Z" },
    { price: "M0 92L40 104L80 60L115 76L160 36L200 54L250 16L280 30L320 8" },
    { second: "M0 100C60 96 110 78 170 58S270 32 320 24" },
  ],
  "renko-kagi-point-figure": [{ pops: "20 92 26 22;50 68 26 22;80 44 26 22;170 68 26 22;200 44 26 22;230 20 26 22;260 -4 26 22" }, { bars: "110 68 26 22;140 92 26 22" }],
  "turtle-trading-donchian": [
    { second: "M0 44H90V44H150V30H200V18H250V6H320M0 104H110V92H190V72H250V58H320" },
    { price: "M0 70L30 96L60 50L95 88L130 60L160 32L185 48L215 20L240 34L280 8L320 20" },
  ],
  "time-series-momentum": [
    { bars: "4 84 18 10;34 84 18 22;64 84 18 14;94 84 18 6" },
    { pops: "124 74 18 10;154 60 18 24;184 46 18 38;214 52 18 32;244 34 18 50;274 40 18 44" },
    { dash: "M0 84H320" },
  ],
  "connors-rsi-2": [{ dash: "M0 98H278" }, { price: "M0 40L25 14L50 106L78 20L105 52L135 10L165 110L190 34L220 12L250 62L275 18" }, { text: "292 104 10" }],
  "elder-triple-screen": [
    { price: "M0 30C80 28 160 16 320 4" },
    { second: "M0 60L40 46L90 74L140 46L190 74L240 48L320 66" },
    { price: "M0 116L60 100L100 110L160 94L200 104L320 86" },
    { dash: "M0 38H320M0 82H320" },
  ],
  "ttm-squeeze": [
    { dash: "M0 28C80 34 200 36 320 22M0 92C80 86 200 84 320 98" },
    { second: "M0 10C60 20 100 48 160 48S250 16 320 2M0 110C60 100 100 72 160 72S250 104 320 118" },
    { price: "M0 80L35 34L70 76L110 52L150 64L185 56L225 34L260 44L320 10" },
  ],
  "pairs-trading-stat-arb": [{ second: "M0 78C50 70 90 72 130 88S220 86 260 62S300 46 320 42" }, { price: "M0 70C50 64 90 50 130 20S220 20 260 52S300 44 320 36" }, { dash: "M150 18V88" }],
  "intermarket-analysis": [{ price: "M0 100L45 78L80 90L130 52L170 66L225 28L260 42L320 12" }, { second: "M0 18L45 36L80 26L130 62L170 50L225 88L260 76L320 108" }],
  "rsi-divergence": [
    { price: "M0 60L60 26L105 50L190 8L240 40L320 54" },
    { second: "M0 104L60 72L105 100L190 86L240 106L320 114" },
    { dash: "M60 26L190 8M60 72L190 86" },
  ],
  "macd-divergence": [
    { price: "M0 56L60 24L110 46L200 6L250 36L320 48" },
    { bars: "16 100 16 14;40 84 16 30;64 72 16 42;88 88 16 26;112 104 16 10;160 100 16 14;184 90 16 24;208 86 16 28;232 98 16 16;256 106 16 8" },
    { dash: "M60 24L200 6M72 68L216 82" },
  ],
  "stochastic-oscillator": [
    { dash: "M0 28H278M0 92H278" },
    { second: "M10 60C40 60 55 20 85 20S135 104 170 104S225 22 278 40" },
    { price: "M0 60C28 60 42 10 72 10S122 112 156 112S214 10 278 24" },
    { text: "292 34 80;292 98 20" },
  ],
  "cci-strategies": [{ dash: "M0 32H262M0 88H262" }, { price: "M0 66L30 40L55 72L90 12L125 58L165 108L195 52L225 74L255 20" }, { text: "270 38 +100;270 94 -100" }],
  "williams-percent-r": [{ dash: "M0 28H270M0 92H270" }, { price: "M0 50L28 14L62 70L100 108L132 60L160 82L195 12L230 40L265 104" }, { text: "280 34 -20;280 98 -80" }],
  "momentum-rate-of-change": [{ dash: "M0 62H290" }, { price: "M0 84C30 104 60 104 90 62S150 8 180 16S230 62 250 76S280 84 288 70" }, { text: "302 68 0" }],
  "relative-strength-rotation": [{ price: "M0 78C80 74 160 50 320 8" }, { second: "M0 78C80 78 180 66 320 48M0 78C80 84 180 88 320 86M0 78C80 90 180 106 320 114" }],
  "on-balance-volume": [{ price: "M0 46L40 28L80 48L130 26L170 46L220 28L260 44L320 26" }, { second: "M0 114H36V102H78V106H120V92H164V84H206V88H250V72H320V64" }],
  "adx-dmi-trend-strength": [{ dash: "M0 74H284" }, { second: "M0 60C50 40 90 40 140 30S230 24 284 30M0 66C50 88 90 96 140 100S230 108 284 104" }, { price: "M0 104C70 104 100 92 140 72S230 16 284 10" }, { text: "296 80 25" }],
  supertrend: [{ second: "M0 100H40V88H85V72H130V58H176M176 20H215V34H255V48H320" }, { price: "M0 84L30 60L55 72L95 36L125 46L160 14L190 66L220 54L255 88L285 76L320 108" }],
  "parabolic-sar": [
    { price: "M0 78L35 58L60 66L105 28L130 36L165 10L200 52L230 44L270 84L320 102" },
    { dots: "10 108;34 104;58 98;82 88;106 74;130 60;154 44;196 8;220 14;244 24;268 38;292 54;314 70" },
  ],
  "heikin-ashi-trend": [{ candles: "12 90 96 112 112 d;58 78 86 104 104 u;104 56 66 92 92 u;150 34 44 76 76 u;196 14 24 56 56 u;242 4 12 38 38 u;288 8 20 32 42 d" }],
  "atr-volatility-breakout": [levels(38, 98), { candles: "12 54 60 76 84 u;58 50 58 78 86 d;104 56 62 74 82 u;150 52 60 80 88 d;196 56 62 76 82 u;242 6 12 70 76 u" }, { text: "284 26 ATR" }],
  "keltner-channel-pullback": [
    { second: "M0 74C100 66 200 36 320 4M0 118C100 112 200 88 320 60" },
    { dash: "M0 96C100 90 200 62 320 32" },
    { price: "M0 92L40 76L80 92L130 56L175 72L225 32L260 50L320 14" },
    { dots: "80 92;175 72;260 50" },
  ],
  "ma-pullback-continuation": [{ second: "M0 104C100 98 200 74 320 34" }, { price: "M0 92L45 66L85 98L135 48L185 78L235 26L270 52L320 6" }, { dots: "85 98;185 78;270 52" }],
  "pivot-points": [{ dash: "M0 22H284M0 60H284M0 98H284" }, { price: "M0 62L35 84L70 60L110 24L150 58L190 42L230 96L280 62" }, { text: "296 28 R1;296 66 P;296 104 S1" }],
  "vwap-reversion-trend": [{ second: "M0 72C80 64 180 62 320 54" }, { price: "M0 70L30 24L65 66L100 106L140 64L180 16L225 60L260 98L320 56" }],
  "opening-range-breakout": [{ zone: "0 46 96 50" }, { dash: "M0 46H320M0 96H320" }, { price: "M0 70L20 50L45 92L70 56L96 76L130 60L160 26L195 38L245 12L270 24L320 6" }],
  "gap-fill-gap-and-go": [{ zone: "104 46 216 28" }, { candles: "12 84 90 112 116 u;58 70 76 98 104 u;130 12 18 42 46 d;176 24 30 58 64 d;222 44 50 74 80 d;268 34 40 70 76 u" }],
  "inside-bar-nr7": [{ dash: "M112 16H320M112 104H320" }, { candles: "50 40 48 84 92 d;112 10 16 104 112 u;174 38 44 74 80 d;230 48 52 68 74 u" }],
  "dow-theory": [{ price: "M0 112L60 60L100 84L165 32L205 58L270 10L320 34" }, { text: "50 48 HH;90 106 HL;154 22 HH;196 80 HL;278 14 HH" }],
  "supply-and-demand-zones": [{ zone: "0 2 320 24;0 94 320 24" }, { price: "M0 70L40 104L70 60L95 72L140 14L185 66L210 54L250 106L285 50L320 34" }],
  "head-and-shoulders": [{ dash: "M20 82L300 82" }, { price: "M0 112L60 46L105 82L160 8L215 82L262 46L320 114" }, { dots: "60 46;160 8;262 46" }],
  "flags-pennants-wedges": [{ dash: "M112 6L232 48M112 40L232 82" }, { price: "M0 116L112 12L138 48L160 24L186 64L210 42L230 78L320 4" }],
  "cup-and-handle": [{ dash: "M20 22H300" }, { price: "M0 44L28 22C50 120 178 120 204 22C218 50 238 50 252 26L320 2" }],
  "multi-timeframe-analysis": [
    { price: "M50 32L140 22L210 28L320 6" },
    { second: "M50 74L90 58L125 70L170 52L205 66L250 48L320 54" },
    { second: "M50 114L66 100L82 110L98 96L114 108L132 98L148 112L166 98L184 106L202 92L220 106L240 94L258 104L280 90L300 100L320 88" },
    { dash: "M0 40H320M0 82H320" },
    { text: "0 26 1D;0 68 4H;0 110 1H" },
  ],
  "trading-styles-scalp-day-swing-position": [{ bars: "0 6 24 18;0 36 78 18;0 66 176 18" }, { pops: "0 96 320 18" }, { text: "34 20 Minutes;88 50 Hours;186 80 Days;8 110 Weeks to months" }],
};

const split = (list: string) => list.split(";").map((item) => item.split(" "));

function MarkShape({ mark }: { mark: Mark }) {
  if ("price" in mark) return <path d={mark.price} className={styles.price} />;
  if ("second" in mark) return <path d={mark.second} className={styles.second} />;
  if ("dash" in mark) return <path d={mark.dash} className={styles.dash} />;
  if ("area" in mark) return <path d={mark.area} className={styles.zone} />;
  if ("dots" in mark) return split(mark.dots).map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="5.5" className={styles.solid} />);
  if ("text" in mark)
    return split(mark.text).map(([x, y, ...words]) => (
      <text key={`${x} ${y}`} x={x} y={y}>
        {words.join(" ")}
      </text>
    ));
  if ("candles" in mark)
    return split(mark.candles).map(([x, high, top, bottom, low, way]) => (
      <g key={x}>
        <rect x={Number(x) + 10.5} y={high} width="3" height={Number(low) - Number(high)} className={styles.solid} />
        <rect x={x} y={top} width="24" height={Number(bottom) - Number(top)} className={way === "u" ? styles.pop : styles.solid} />
      </g>
    ));
  const [list, look] = "bars" in mark ? [mark.bars, styles.solid] : "pops" in mark ? [mark.pops, styles.pop] : [mark.zone, styles.zone];
  return split(list).map(([x, y, w, h]) => <rect key={`${x} ${y}`} x={x} y={y} width={w} height={h} className={look} />);
}

export default function StrategyDrawing({ slug }: { slug: string }) {
  const marks = DRAWINGS[slug];
  if (!marks) return null;
  return (
    <svg viewBox="0 0 320 120" className={styles.drawing} aria-hidden="true">
      {marks.map((mark, i) => (
        <MarkShape key={i} mark={mark} />
      ))}
    </svg>
  );
}
