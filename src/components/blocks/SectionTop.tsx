import { Fragment, type ReactNode } from "react";
import Wordmark from "@/components/home/Wordmark";
import styles from "./blocks.module.css";

// Width and height of each name in the heading font, in ems, so every name is
// drawn at the same letter size. Add a line here for a new page (measure with
// canvas measureText at 700 weight).
const SHAPES: Record<string, [number, number]> = {
  Learn: [2.578, 0.715],
  "Prop Firms": [4.956, 0.915],
  Courses: [3.792, 0.73],
  "Signal Groups": [6.585, 0.915],
  Brokers: [3.589, 0.715],
  Crypto: [3.236, 0.915],
  Tools: [2.449, 0.715],
  Strategies: [4.939, 0.915],
  "Start here": [4.822, 0.73],
  "My Hub": [3.554, 0.9],
};
const LETTER = 240;

/** The top of a section page: its name in gold bars, with plain facts beside it. */
export default function SectionTop({ title, facts = [], id }: { title: string; facts?: ReactNode[]; id?: string }) {
  const [w, h] = SHAPES[title] ?? [title.length * 0.55, 0.92];
  return (
    <header className={styles.top}>
      <h1 id={id} className="sr-only">
        {title}
      </h1>
      <Wordmark text={title} className={styles.word} style={{ width: Math.round(w * LETTER), aspectRatio: w / h }} />
      {facts.length > 0 && (
        <p className={styles.facts}>
          {facts.map((fact, i) => (
            <Fragment key={i}>
              {i > 0 && <br />}
              {fact}
            </Fragment>
          ))}
        </p>
      )}
    </header>
  );
}
