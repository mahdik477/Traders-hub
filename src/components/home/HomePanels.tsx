"use client";

import { useId, useState, useSyncExternalStore, type ReactNode } from "react";
import styles from "./home.module.css";

export type HomePanel = {
  slug: string;
  title: string;
  count: number;
  tone: "ivory" | "gold" | "umber" | "sand" | "ochre" | "ink" | "stone" | "bronze";
  body: ReactNode;
};

// Same width as the phone rules in home.module.css.
const STACKED = "(max-width: 1180px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(STACKED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * One panel per section, all the same size, one open at a time. Side by side
 * on a computer (the first starts open), stacked on a phone (all start closed,
 * so every section is on the first screen).
 */
export default function HomePanels({ panels }: { panels: HomePanel[] }) {
  const id = useId();
  const stacked = useSyncExternalStore(subscribe, () => window.matchMedia(STACKED).matches, () => false);
  // null = nobody has picked yet, so the starting state above applies.
  const [picked, setPicked] = useState<number | null>(null);
  const open = picked ?? (stacked ? -1 : 0);

  return (
    <div className={styles.row} style={{ "--count": panels.length } as React.CSSProperties}>
      {panels.map((panel, i) => {
        const on = i === open;
        return (
          <section
            key={panel.slug}
            data-tone={panel.tone}
            data-open={on || undefined}
            data-untouched={picked === null || undefined}
            className={styles.panel}
          >
            <h2 className={styles.heading}>
              <button
                type="button"
                className={styles.tab}
                aria-expanded={on}
                aria-controls={`${id}-${panel.slug}`}
                onClick={(event) => {
                  const tab = event.currentTarget;
                  const before = tab.getBoundingClientRect().top;
                  setPicked(on && stacked ? -1 : i);
                  // Closing a tall panel above would throw the page around, so
                  // keep the tapped title where the finger is.
                  if (stacked) {
                    requestAnimationFrame(() =>
                      window.scrollBy({ top: tab.getBoundingClientRect().top - before, behavior: "instant" }),
                    );
                  }
                }}
              >
                <span className={styles.name}>{panel.title}</span>
                <span className={styles.count}>{panel.count}</span>
              </button>
            </h2>
            <div id={`${id}-${panel.slug}`} className={styles.body}>
              {panel.body}
            </div>
          </section>
        );
      })}
    </div>
  );
}
