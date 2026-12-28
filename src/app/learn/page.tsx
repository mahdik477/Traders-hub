import type { Metadata } from "next";
import Link from "next/link";
import { getSection } from "@/lib/sections";
import { LEARN_GROUPS, LEARN_TOPICS } from "@/lib/learn-topics";
import { DoneTick, ProgressSummary } from "@/components/ProgressBits";
import blocks from "@/components/blocks/blocks.module.css";
import SectionTop from "@/components/blocks/SectionTop";
import styles from "@/components/learn/learn.module.css";

const section = getSection("learn");

export const metadata: Metadata = {
  title: "Learn trading: free beginner lessons",
  description: section.summary,
};

export default function LearnPage() {
  return (
    <div>
      <SectionTop title={section.title} fact="Free lessons" />

      <ProgressSummary kind="learn" ids={LEARN_TOPICS.map((t) => t.slug)} noun="lessons" className="mt-4" hideWhenEmpty />

      <div className={`${blocks.sheet} ${styles.groups}`}>
        {LEARN_GROUPS.map((group) => (
          <section key={group.title} className={styles.group}>
            <h2>{group.title}</h2>
            <ol>
              {group.topics.map((topic) => (
                <li key={topic.slug} className="lift-card kit-panel">
                  <h3>
                    <Link href={`/learn/${topic.slug}`}>{topic.title}</Link>
                  </h3>
                  <DoneTick kind="learn" id={topic.slug} />
                  <p>{topic.covers}</p>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      <p className="meta mt-6">Best read in order.</p>
    </div>
  );
}
