import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeftIcon } from "@/components/icons";
import TrackView from "@/components/TrackView";
import MarkDoneButton from "@/components/MarkDoneButton";
import { DoneTick } from "@/components/ProgressBits";
import LessonDrawing from "@/components/learn/LessonDrawing";
import blocks from "@/components/blocks/blocks.module.css";
import styles from "@/components/learn/learn.module.css";
import { LEARN_TOPICS, learnTopicIndex, type LearnTopic } from "@/lib/learn-topics";

// The shared shell every /learn/<slug> page wraps its content in — hero,
// an in-page jump nav, and a prev/next footer through the nine lessons.
// Mirrors InteractiveStrategyPage.tsx's job for the strategies section:
// one shell, not nine near-identical headers.
export default function LearnPageShell({
  topic,
  toc,
  children,
}: {
  topic: LearnTopic;
  toc: { id: string; label: string }[];
  children: ReactNode;
}) {
  const index = learnTopicIndex(topic.slug);
  const prev = index > 0 ? LEARN_TOPICS[index - 1] : null;
  const next = index < LEARN_TOPICS.length - 1 ? LEARN_TOPICS[index + 1] : null;

  return (
    <div>
      <TrackView kind="learn" id={topic.slug} />
      <Link href="/learn" className="back-link">
        <ChevronLeftIcon className="size-4" />
        Back to Learn
      </Link>

      <header className={`${blocks.tone} ${styles.hero}`} data-tone={topic.tone}>
        <div>
          <h1 className={styles.title}>{topic.title}</h1>
          <p className="mt-5 flex flex-wrap items-center gap-3 font-semibold">
            {topic.readMinutes} min read
            <DoneTick kind="learn" id={topic.slug} />
          </p>
        </div>
        <LessonDrawing slug={topic.slug} />
      </header>
      <p className="meta mt-2">Example drawing. Any prices or amounts are made up.</p>

      <div className="lg:grid lg:grid-cols-[minmax(0,48rem)_minmax(0,1fr)] lg:gap-14">
        {toc.length > 0 && (
          <nav aria-label="Jump to section" className="mt-6 lg:order-2 lg:mt-10">
            <ul className="flex flex-wrap gap-x-6 lg:sticky lg:top-24 lg:block">
              {toc.map((item) => (
                <li key={item.id} className="lg:border-t lg:border-border">
                  <a
                    href={`#${item.id}`}
                    className="inline-flex min-h-11 items-center font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-accent lg:flex lg:no-underline lg:hover:underline"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="mt-8 min-w-0 space-y-12 lg:mt-10">{children}</div>
      </div>

      <div className="mt-10 flex max-w-3xl flex-wrap items-center gap-3 border-t border-border pt-6">
        <MarkDoneButton kind="learn" id={topic.slug} label="Mark this lesson as done" doneLabel="Lesson done" />
        <p className="meta">
          Lesson {index + 1} of {LEARN_TOPICS.length}. Ticks show on the Learn page, the Start here path and My Hub.
        </p>
      </div>

      <p className="meta mt-12 max-w-3xl border-t border-border pt-6">
        This page explains general trading concepts for learning purposes only — it is not
        financial advice and not a recommendation to trade any particular market or instrument.
        See the full{" "}
        <Link href="/disclaimer" className="text-accent hover:underline">
          disclaimer
        </Link>
        .
      </p>

      <nav aria-label="Other lessons" className={styles.near}>
        {prev ? <NearLesson label="Previous" topic={prev} /> : <NearLesson label="All lessons" />}
        {next ? <NearLesson label="Next" topic={next} /> : <NearLesson label="All lessons" />}
      </nav>
    </div>
  );
}

/** A block to the lesson before or after, in that lesson's colour. */
function NearLesson({ label, topic }: { label: string; topic?: LearnTopic }) {
  return (
    <Link href={topic ? `/learn/${topic.slug}` : "/learn"} className={blocks.tone} data-tone={topic?.tone ?? "ink"}>
      <small>{label}</small>
      <b>{topic?.title ?? "Learn"}</b>
    </Link>
  );
}
