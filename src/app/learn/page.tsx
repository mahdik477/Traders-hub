import type { Metadata } from "next";
import Link from "next/link";
import { getSection } from "@/lib/sections";
import { LEARN_TOPICS } from "@/lib/learn-topics";
import { DoneTick, ProgressSummary } from "@/components/ProgressBits";
import blocks from "@/components/blocks/blocks.module.css";
import SectionTop from "@/components/blocks/SectionTop";
import LessonDrawing from "@/components/learn/LessonDrawing";
import styles from "@/components/learn/learn.module.css";

const section = getSection("learn");

export const metadata: Metadata = {
  title: section.title,
  description: section.summary,
};

export default function LearnPage() {
  const minutes = LEARN_TOPICS.reduce((sum, topic) => sum + topic.readMinutes, 0);
  return (
    <div>
      <SectionTop title={section.title} facts={[`${LEARN_TOPICS.length} free lessons`, `${minutes} minutes in total`]} />

      <ProgressSummary kind="learn" ids={LEARN_TOPICS.map((t) => t.slug)} noun="lessons" className="mt-4" hideWhenEmpty />

      <ol className={styles.tiles}>
        {LEARN_TOPICS.map((topic) => (
          <li key={topic.slug} className={`${blocks.tone} ${styles.tile}`} data-tone={topic.tone}>
            <LessonDrawing slug={topic.slug} />
            <h2 className={styles.name}>
              <Link href={`/learn/${topic.slug}`}>{topic.title}</Link>
            </h2>
            <p className={styles.covers}>{topic.covers}</p>
            <p className={styles.time}>
              {topic.readMinutes} min
              <DoneTick kind="learn" id={topic.slug} />
            </p>
          </li>
        ))}
      </ol>
      <p className="meta mt-4">Best read in order. Prices and amounts in the drawings are made up.</p>
    </div>
  );
}
