import styles from "./home.module.css";

// Made-up candles: x, high, body top, body bottom, low, filled.
const CANDLES: [number, number, number, number, number, boolean][] = [
  [16, 128, 140, 172, 184, false],
  [38, 150, 166, 196, 212, false],
  [60, 158, 170, 194, 218, true],
  [82, 130, 142, 172, 180, true],
  [104, 124, 140, 152, 176, false],
  [126, 108, 122, 154, 164, true],
  [148, 96, 118, 136, 158, false],
  [170, 112, 128, 142, 170, false],
];

/** The three prices a trade idea names. No figures, and the last price sits
 *  between the target and the stop: it must not look like a win. */
export default function SignalDrawing() {
  return (
    <svg viewBox="0 0 300 300" role="img" aria-label="Made-up chart with the target, entry and stop loss of a trade idea marked" className={styles.candle}>
      {CANDLES.map(([x, high, top, bottom, low, up]) => (
        <g key={x} stroke="#e8c56a" strokeWidth="1.5">
          <path d={`M${x} ${high}V${low}`} />
          <rect x={x - 7} y={top} width="14" height={bottom - top} fill={up ? "#e8c56a" : "#070708"} />
        </g>
      ))}
      <path d="M8 40H200M8 260H200" stroke="#8d8271" strokeWidth="1.5" strokeDasharray="5 5" />
      <path d="M8 142H200" stroke="#f6f3ec" strokeWidth="1.5" />
      <g fontWeight="500" fontSize="18" fill="#f6f3ec">
        <text x="212" y="46">Target</text>
        <text x="212" y="148">Entry</text>
        <text x="212" y="266">Stop loss</text>
      </g>
    </svg>
  );
}
