import styles from "./home.module.css";

/** What the four prices on a candlestick are called. */
export default function CandleDiagram() {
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
