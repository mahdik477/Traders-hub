import type { ReactNode } from "react";
import Link from "next/link";
import styles from "./home.module.css";

type Tone = "ivory" | "gold" | "umber" | "sand" | "ochre" | "ink" | "stone" | "bronze";

/** One section on the homepage map. The title link covers the whole tile; the
 *  quick links sit above it and show on wide screens only. */
export function HomeTile({ tone, title, href, count, fact, links }: {
  tone: Tone;
  title: string;
  href: string;
  count: number;
  fact: string;
  links: { href: string; label: string }[];
}) {
  return (
    <li className={styles.tile} data-tone={tone}>
      <h2 className={styles.name}>
        <Link href={href}>{title}</Link>
      </h2>
      <span className={styles.big}>{count}</span>
      <p className={styles.fact}>{fact}</p>
      <ul className={styles.quick}>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} aria-label={`${title}: ${link.label}`}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}

/** A block under the map with something from one section already open. */
export function HomeBlock({ tone, title, fact, href, all, note, children }: {
  tone: Tone;
  title: string;
  fact?: string;
  href: string;
  all: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.block} data-tone={tone}>
      <h2 className={styles.title}>{title}</h2>
      {fact && <p className={styles.fact}>{fact}</p>}
      <div className={styles.view}>{children}</div>
      {note && <p className={styles.note}>{note}</p>}
      <Link href={href} className={styles.go}>
        {all}
      </Link>
    </section>
  );
}
