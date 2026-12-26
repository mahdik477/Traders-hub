"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { HomePanel } from "./HomePanels";
import styles from "./home.module.css";

export type BoardItem = {
  href: string;
  name: string;
  fact: string;
  section: string;
  tone: HomePanel["tone"];
};

const ROWS = 5;
const EVERY_MS = 3000;

/**
 * Real listings from every section. The whole board flips to the next five
 * every three seconds, like a departures board. Stops only when paused, while
 * keyboard focus is on a row, and under reduced motion. The order is fixed and mixes the sections
 * evenly: it is not a ranking.
 */
export default function ListingBoard({ items }: { items: BoardItem[] }) {
  const [turn, setTurn] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const running = !paused && !held && items.length > ROWS;

  useEffect(() => {
    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setTurn((n) => n + 1);
    }, EVERY_MS);
    return () => window.clearInterval(id);
  }, [running]);

  return (
    <div
      className={styles.board}
      onFocus={(event) => setHeld(event.target.matches("a:focus-visible"))}
      onBlur={() => setHeld(false)}
    >
      <ul>
        {Array.from({ length: Math.min(ROWS, items.length) }, (_, row) => {
          const item = items[(turn * ROWS + row) % items.length];
          return (
            <li key={row} data-tone={item.tone}>
              <Link key={item.href} href={item.href} className={turn > 0 ? styles.flip : undefined} style={{ animationDelay: `${row * 70}ms` }}>
                <i aria-hidden="true" />
                <span>
                  <b>{item.name}</b>
                  <small>{item.section}</small>
                </span>
                <em>{item.fact}</em>
              </Link>
            </li>
          );
        })}
      </ul>
      <button type="button" className={styles.pause} onClick={() => setPaused((value) => !value)} aria-label={paused ? "Play the listings" : "Pause the listings"}>
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      </button>
    </div>
  );
}
