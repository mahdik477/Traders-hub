import styles from "./learn.module.css";

// One drawing per lesson, showing something that lesson teaches. Every price
// is made up. Colours come from the block it sits on: --fg for lines and
// text, --pop for the part to notice.

function Candle({ x, high, top, bottom, low, up }: { x: number; high: number; top: number; bottom: number; low: number; up: boolean }) {
  return (
    <g>
      <rect x={x + 14} y={high} width="4" height={low - high} className={styles.ink} />
      <rect x={x} y={top} width="32" height={bottom - top} className={up ? styles.pop : styles.ink} />
    </g>
  );
}

const DRAWINGS: Record<string, React.ReactNode> = {
  // A currency pair is one currency priced in another.
  "markets-and-instruments": (
    <>
      <text x="0" y="72" className={styles.huge}>EUR/USD</text>
      <rect x="0" y="100" width="150" height="50" className={styles.ink} />
      <rect x="156" y="100" width="164" height="50" className={styles.pop} />
      <text x="14" y="132" className={styles.onInk}>1 euro</text>
      <text x="170" y="132" className={styles.label}>1.0850 dollars</text>
    </>
  ),
  // 10:1 leverage: one tenth of the position is your own money.
  "orders-and-leverage": (
    <>
      <text x="0" y="60" className={styles.huge}>10:1</text>
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={i * 32.4} y="84" width="28.4" height="38" className={i === 0 ? styles.ink : styles.pop} />
      ))}
      <text x="0" y="146" className={styles.label}>$1,000 yours</text>
      <text x="320" y="146" textAnchor="end" className={styles.label}>$10,000 position</text>
    </>
  ),
  "candlesticks-and-charts": (
    <>
      <Candle x={0} high={78} top={92} bottom={130} low={146} up />
      <Candle x={48} high={56} top={70} bottom={104} low={118} up />
      <Candle x={96} high={60} top={74} bottom={112} low={134} up={false} />
      <Candle x={144} high={40} top={52} bottom={106} low={116} up />
      <Candle x={192} high={4} top={16} bottom={66} low={80} up />
      <Candle x={240} high={10} top={26} bottom={82} low={96} up={false} />
      <Candle x={288} high={62} top={76} bottom={122} low={140} up={false} />
    </>
  ),
  // How long a position is usually held.
  "timeframes-and-styles": (
    <>
      {[
        ["Scalping", "minutes", 34],
        ["Day trading", "hours", 92],
        ["Swing trading", "days", 190],
        ["Position trading", "months", 320],
      ].map(([name, held, width], i) => (
        <g key={name}>
          <text x="0" y={12 + i * 38} className={styles.small}>{name}</text>
          <text x="320" y={12 + i * 38} textAnchor="end" className={styles.small}>{held}</text>
          <rect x="0" y={18 + i * 38} width={width} height="14" className={i === 3 ? styles.pop : styles.ink} />
        </g>
      ))}
    </>
  ),
  "technical-analysis-essentials": (
    <>
      <path d="M0 34H320M0 122H320" className={styles.dash} />
      <text x="320" y="24" textAnchor="end" className={styles.small}>Resistance</text>
      <text x="320" y="144" textAnchor="end" className={styles.small}>Support</text>
      <path d="M0 96L26 62L44 78L78 36L102 66L118 58L150 120L172 90L188 100L222 37L246 74L262 66L290 119L320 78" className={styles.line} />
    </>
  ),
  // Same share price, different profit per share.
  "fundamental-analysis-and-metrics": (
    <>
      <text x="0" y="14" className={styles.small}>$100 share, $10 profit per share</text>
      <rect x="0" y="22" width="40" height="38" className={styles.ink} />
      <text x="54" y="51" className={styles.big}>P/E 10</text>
      <text x="0" y="94" className={styles.small}>$100 share, $2 profit per share</text>
      <rect x="0" y="102" width="200" height="38" className={styles.pop} />
      <text x="214" y="131" className={styles.big}>P/E 50</text>
    </>
  ),
  // Risk 1 to try to make 3.
  "risk-management": (
    <>
      <text x="0" y="60" className={styles.huge}>1:3</text>
      <rect x="0" y="84" width="77" height="38" className={styles.ink} />
      <rect x="81" y="84" width="239" height="38" className={styles.pop} />
      <text x="0" y="146" className={styles.label}>Risk $100</text>
      <text x="320" y="146" textAnchor="end" className={styles.label}>Target $300</text>
    </>
  ),
  "trading-psychology": (
    <>
      <path d="M0 132L40 126L72 112L100 116L134 84L160 72L196 26L214 34L240 82L262 74L290 122L320 128" className={styles.line} />
      <circle cx="196" cy="26" r="11" className={styles.ink} />
      <text x="178" y="24" textAnchor="end" className={styles.label}>Bought on FOMO</text>
    </>
  ),
  // The gap between the two prices is the cost.
  "costs-fees-and-platforms": (
    <>
      <text x="0" y="16" className={styles.small}>Buy</text>
      <text x="0" y="50" className={styles.big}>1.0852</text>
      <rect x="0" y="64" width="320" height="26" className={styles.pop} />
      <text x="10" y="82" className={styles.small}>Spread: 2 pips</text>
      <text x="0" y="112" className={styles.small}>Sell</text>
      <text x="0" y="146" className={styles.big}>1.0850</text>
    </>
  ),
};

export default function LessonDrawing({ slug }: { slug: string }) {
  return (
    <svg viewBox="0 0 320 152" aria-hidden="true" className={styles.drawing}>
      {DRAWINGS[slug]}
    </svg>
  );
}
