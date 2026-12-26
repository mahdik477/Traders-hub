import styles from "./home.module.css";

/** What the four prices on a candlestick are called. */
export function CandleDiagram() {
  return (
    <svg viewBox="0 0 320 300" role="img" aria-label="A candlestick with its high, close, open and low labelled" className={styles.candle}>
      <g fill="#1a1408">
        <rect x="96" y="14" width="6" height="272" />
        <rect x="58" y="70" width="82" height="150" fill="#e9b949" stroke="#1a1408" strokeWidth="5" />
      </g>
      <path d="M108 16H196M146 70H196M146 220H196M108 284H196" stroke="#1a1408" strokeWidth="1.5" strokeDasharray="4 5" />
      <g fontWeight="600" fontSize="19" fill="#1a1408">
        <text x="206" y="23">High</text>
        <text x="206" y="77">Close</text>
        <text x="206" y="226">Open</text>
        <text x="206" y="290">Low</text>
      </g>
    </svg>
  );
}

// Made-up prices from a fixed seed, so the drawing is the same on every build.
function madeUpPrices(): number[] {
  let seed = 11;
  let value = 0;
  return Array.from({ length: 150 }, (_, i) => {
    seed = (seed * 16807) % 2147483647;
    value += (i < 55 ? -0.34 : i < 112 ? 0.5 : -0.38) + (seed / 2147483647 - 0.5) * 3.1;
    return value;
  });
}

const PRICES = madeUpPrices();
const LOW = Math.min(...PRICES);
const HIGH = Math.max(...PRICES);

const average = (length: number) =>
  PRICES.map((_, i) => {
    const part = PRICES.slice(Math.max(0, i - length + 1), i + 1);
    return part.reduce((sum, n) => sum + n, 0) / part.length;
  });

const line = (values: number[]) =>
  "M" + values.map((v, i) => `${((i * 700) / 149).toFixed(1)} ${(300 - ((v - LOW) / (HIGH - LOW)) * 280).toFixed(1)}`).join("L");

/** Illustration of a moving average crossover. Never real market data. */
export function CrossoverDrawing() {
  return (
    <svg viewBox="0 0 700 320" preserveAspectRatio="none" role="img" aria-label="Made-up price line with two moving averages crossing" className={styles.crossover}>
      <path d={line(PRICES)} stroke="#c7a35c" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <path className={styles.drawn} pathLength={1} d={line(average(34))} stroke="#f8f3e6" strokeWidth="4" />
      <path className={styles.drawn} pathLength={1} d={line(average(12))} stroke="#f2c14e" strokeWidth="4" />
    </svg>
  );
}
