import type { Metadata } from "next";
import Link from "next/link";
import { getSection } from "@/lib/sections";
import { LEARN_TOPICS } from "@/lib/learn-topics";
import { DoneTick, ProgressSummary } from "@/components/ProgressBits";
import PageIntro from "@/components/PageIntro";

const section = getSection("learn");

export const metadata: Metadata = {
  title: section.title,
  description: section.summary,
};

export default function LearnPage() {
  return (
    <div>
      <PageIntro
        size="lg"
        title={<>{section.title}</>}
        lede={<>{LEARN_TOPICS.length} free lessons for complete beginners. Go in order, or open the one you need.</>}
      />
      <ProgressSummary kind="learn" ids={LEARN_TOPICS.map((t) => t.slug)} noun="parts" className="mt-6 max-w-xl" hideWhenEmpty />

      <ol className="mt-8 max-w-3xl">
        {LEARN_TOPICS.map((topic, i) => (
          <li key={topic.slug} className="border-t border-border last:border-b">
            <Link href={`/learn/${topic.slug}`} className="group flex gap-4 py-5 sm:gap-6">
              <span className="w-6 shrink-0 text-xl font-semibold tabular-nums text-accent">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2 text-lg font-semibold text-foreground group-hover:text-accent">
                  {topic.title}
                  <DoneTick kind="learn" id={topic.slug} />
                </span>
                <span className="mt-1 block leading-relaxed text-muted">{topic.summary}</span>
              </span>
              <span className="shrink-0 pt-1 text-sm text-subtle">{topic.readMinutes} min</span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-muted">
        Know the basics already?{" "}
        <Link href="/strategies" className="text-accent underline underline-offset-4">
          Try a strategy
        </Link>{" "}
        or look up a word in the{" "}
        <Link href="/glossary" className="text-accent underline underline-offset-4">
          glossary
        </Link>
        .
      </p>
    </div>
  );
}
