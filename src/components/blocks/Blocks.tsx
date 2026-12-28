import Link from "next/link";
import styles from "./blocks.module.css";

export type Block = {
  key: string;
  label: string;
  note?: string;
  /** A link, or (inside a client component) a button. */
  href?: string;
  onClick?: () => void;
  active?: boolean;
};

/**
 * The homepage's plain list of names under hairlines, used here as links, tabs
 * or filters. The chosen one turns gold.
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
  const links = items.some((item) => item.href);
  const list = (
    <ul className={styles.blocks} style={{ ["--cols" as string]: cols }}>
      {items.map((item) => {
        const shared = {
          className: styles.block,
          "data-active": item.active || undefined,
        };
        const body = (
          <>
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
    <nav aria-label={label} className={`${styles.sheet} ${className}`}>
      {list}
    </nav>
  ) : (
    <div role="group" aria-label={label} className={`${styles.sheet} ${className}`}>
      {list}
    </div>
  );
}
