import styles from "./home.module.css";

const WIDTH = 1920;
const HEIGHT = 560;
const STEP = 16;

type Candle = { x: number; open: number; close: number; high: number; low: number };

/** Made-up candles from a fixed seed, so the drawing is the same on every
 *  build. They swing around one level and never trend upwards: a line
 *  that climbs to the right would read as a promise of gains. */
function madeUpCandles(): Candle[] {
  let seed = 29;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const candles: Candle[] = [];
  let price = 300;
  for (let i = 0; i < WIDTH / STEP; i++) {
    const target = 300 + 92 * Math.sin(i / 8.5) + 46 * Math.sin(i / 3.7 + 1);
    const open = price;
    const close = open + (target - open) * 0.32 + (random() - 0.5) * 54;
    candles.push({
      x: i * STEP + STEP / 2,
      open,
      close,
      high: Math.min(open, close) - random() * 26,
      low: Math.max(open, close) + random() * 26,
    });
    price = close;
  }
  return candles;
}

const CANDLES = madeUpCandles();
const wicks = CANDLES.map((c) => `M${c.x} ${c.high.toFixed(1)}V${c.low.toFixed(1)}`).join("");
const bodies = (up: boolean) =>
  CANDLES.filter((c) => c.close < c.open === up)
    .map((c) => {
      const top = Math.min(c.open, c.close);
      const tall = Math.max(2, Math.abs(c.open - c.close));
      return `M${c.x - 5} ${top.toFixed(1)}h10v${tall.toFixed(1)}h-10z`;
    })
    .join("");

/** The candlestick chart behind the site name and each section name. Decoration, never real prices. */
export default function MarketBackdrop({ className = styles.market }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <path d={wicks} className={styles.wick} />
      <path d={bodies(true)} className={styles.up} />
      <path d={bodies(false)} className={styles.down} />
    </svg>
  );
}
