import type { ReactNode } from "react";
import Link from "next/link";
import styles from "./home.module.css";

/** One line of the section list under the site name. */
export function SectionLink({ title, href, fact }: { title: string; href: string; fact: string }) {
  return (
    <li>
      <Link href={href}>
        <b>{title}</b>
        <span>{fact}</span>
      </Link>
    </li>
  );
}

/** A section of the page with something from that part of the site already open. */
export function HomeSection({ title, href, all, note, children }: {
  title: string;
  href: string;
  all: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.section}>
      <header className={styles.head}>
        <h2>
          <Link href={href}>{title}</Link>
        </h2>
        <Link href={href} className={styles.all}>
          {all}
        </Link>
      </header>
      <div className={styles.view}>{children}</div>
      {note && <p className={styles.note}>{note}</p>}
    </section>
  );
}
