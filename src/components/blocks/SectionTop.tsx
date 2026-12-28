import type { ReactNode } from "react";
import MarketBackdrop from "@/components/home/MarketBackdrop";
import styles from "./blocks.module.css";

/** The top of a section page: its name in plain gold over the homepage's
 *  made-up candles, with one line of facts under it. No counts, no slogans. */
export default function SectionTop({
  title,
  fact,
  id,
  short = false,
}: {
  title: ReactNode;
  fact?: string;
  id?: string;
  /** Less height, for a page whose listings should show when it opens. */
  short?: boolean;
}) {
  return (
    <header className={`${styles.top} ${short ? styles.short : ""}`}>
      <MarketBackdrop className={styles.market} />
      <h1 id={id} className={styles.name}>
        {title}
      </h1>
      {fact && <p className={styles.facts}>{fact}</p>}
    </header>
  );
}
