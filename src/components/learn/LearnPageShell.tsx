import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeftIcon } from "@/components/icons";
import TrackView from "@/components/TrackView";
import MarkDoneButton from "@/components/MarkDoneButton";
import { DoneTick } from "@/components/ProgressBits";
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

      <header className="mt-5 max-w-4xl border-t-[3px] border-[var(--color-gold)] pt-6">
        <h1 className="lesson-title">{topic.title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{topic.summary}</p>
        <p className="mt-4 flex flex-wrap items-center gap-3 text-sm font-medium text-foreground">
          {topic.readMinutes} min read
          <DoneTick kind="learn" id={topic.slug} />
        </p>
      </header>

      {toc.length > 0 && (
        <nav aria-label="Jump to section" className="mt-6 flex max-w-4xl flex-wrap gap-x-6 border-y border-border py-1">
          {toc.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="inline-flex min-h-11 items-center text-sm font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-accent"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}

      <div className="mt-10 max-w-3xl space-y-12">{children}</div>

      <div className="mt-10 kit-panel flex max-w-3xl flex-wrap items-center gap-3 p-4">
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

      <div className="mt-8 grid grid-cols-1 gap-3 border-t border-border pt-8 sm:grid-cols-2">
        {prev ? (
          <Link
            href={`/learn/${prev.slug}`}
            className="lift-card kit-panel flex min-h-11 items-center gap-3 p-4"
          >
            <span className="min-w-0">
              <span className="meta block">Previous</span>
              <span className="block truncate font-semibold text-foreground">{prev.title}</span>
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/learn/${next.slug}`}
            className="lift-card kit-panel flex min-h-11 items-center justify-end gap-3 p-4 text-right"
          >
            <span className="min-w-0">
              <span className="meta block">Next</span>
              <span className="block truncate font-semibold text-foreground">{next.title}</span>
            </span>
          </Link>
        ) : (
          <Link
            href="/learn"
            className="lift-card flex items-center justify-end gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4 text-right transition-colors hover:border-accent/50"
          >
            <span className="min-w-0">
              <span className="meta block">That&apos;s the whole course</span>
              <span className="block truncate font-semibold text-foreground">Back to Learn overview</span>
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
