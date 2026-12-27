import styles from "./home.module.css";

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
export default function CrossoverDrawing() {
  return (
    <svg viewBox="0 0 700 320" preserveAspectRatio="none" role="img" aria-label="Made-up price line with two moving averages crossing" className={styles.crossover}>
      <path d={line(PRICES)} stroke="#c7a35c" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <path d={line(average(34))} stroke="#f8f3e6" strokeWidth="4" />
      <path d={line(average(12))} stroke="#f2c14e" strokeWidth="4" />
    </svg>
  );
}
