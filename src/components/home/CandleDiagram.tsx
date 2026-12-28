import styles from "./home.module.css";

/** What the four prices on a candlestick are called. */
export default function CandleDiagram() {
  return (
    <svg viewBox="0 0 300 300" role="img" aria-label="A candlestick with its high, close, open and low labelled" className={styles.candle}>
      <path d="M79 12V288" stroke="#e8c56a" strokeWidth="4" />
      <rect x="40" y="72" width="78" height="150" fill="#e8c56a" />
      <path d="M92 14H190M128 74H190M128 220H190M92 286H190" stroke="#8d8271" strokeWidth="1.5" />
      <g fontWeight="500" fontSize="18" fill="#f6f3ec">
        <text x="202" y="20">High</text>
        <text x="202" y="80">Close</text>
        <text x="202" y="226">Open</text>
        <text x="202" y="292">Low</text>
      </g>
    </svg>
  );
}
