import type { Metadata } from "next";
import Link from "next/link";
import { getSection } from "@/lib/sections";
import { LEARN_TOPICS } from "@/lib/learn-topics";
import { DoneTick, ProgressSummary } from "@/components/ProgressBits";
import blocks from "@/components/blocks/blocks.module.css";
import SectionTop from "@/components/blocks/SectionTop";
import CandleDiagram from "@/components/home/CandleDiagram";
import styles from "@/components/learn/learn.module.css";

const section = getSection("learn");

export const metadata: Metadata = {
  title: section.title,
  description: section.summary,
};

export default function LearnPage() {
  return (
    <div>
      <SectionTop title={section.title} fact="Free lessons" />

      <ProgressSummary kind="learn" ids={LEARN_TOPICS.map((t) => t.slug)} noun="lessons" className="mt-4" hideWhenEmpty />

      <div className={`${blocks.sheet} ${styles.index}`}>
        <div className={styles.picture}>
          <CandleDiagram />
        </div>
        <ol className={styles.lessons}>
          {LEARN_TOPICS.map((topic) => (
            <li key={topic.slug}>
              <Link href={`/learn/${topic.slug}`}>
                <span>
                  <b>{topic.title}</b>
                  <small>{topic.covers}</small>
                </span>
                <DoneTick kind="learn" id={topic.slug} />
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <p className="meta mt-6">Best read in order.</p>
    </div>
  );
}
