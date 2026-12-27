import Link from "next/link";
import type { Tone } from "./tones";
import styles from "./blocks.module.css";

export type Block = {
  key: string;
  label: string;
  /** The large line: a count, or a short word. */
  big?: string | number;
  note?: string;
  tone: Tone;
  /** A link, or (inside a client component) a button. */
  href?: string;
  onClick?: () => void;
  active?: boolean;
};

/**
 * A row of colour blocks used as links, tabs or filters. Once one is chosen
 * the others turn dark, so the chosen one stands out without a tick or icon.
 */
export default function Blocks({
  items,
  cols,
  label,
  className = "",
}: {
  items: Block[];
  cols: number;
  /** Read out by screen readers. */
  label: string;
  className?: string;
}) {
  const chosen = items.some((item) => item.active);
  const links = items.some((item) => item.href);
  const list = (
    <ul className={styles.blocks} style={{ ["--cols" as string]: cols }}>
      {items.map((item) => {
        const shared = {
          className: `${styles.tone} ${styles.block}`,
          "data-tone": chosen && !item.active ? "ink" : item.tone,
          "data-active": item.active || undefined,
        };
        const body = (
          <>
            {item.big != null && <span className={styles.big}>{item.big}</span>}
            <span className={styles.label}>{item.label}</span>
            {item.note && <span className={styles.note}>{item.note}</span>}
          </>
        );
        return (
          <li key={item.key}>
            {item.href ? (
              <Link href={item.href} aria-current={item.active ? "page" : undefined} {...shared}>
                {body}
              </Link>
            ) : (
              <button type="button" aria-pressed={item.active ?? false} onClick={item.onClick} {...shared}>
                {body}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
  return links ? (
    <nav aria-label={label} className={className}>
      {list}
    </nav>
  ) : (
    <div role="group" aria-label={label} className={className}>
      {list}
    </div>
  );
}
