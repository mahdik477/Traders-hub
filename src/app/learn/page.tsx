import type { Metadata } from "next";
import Link from "next/link";
import { getSection } from "@/lib/sections";
import { LEARN_TOPICS } from "@/lib/learn-topics";
import { DoneTick, ProgressSummary } from "@/components/ProgressBits";

const section = getSection("learn");

export const metadata: Metadata = {
  title: section.title,
  description: section.summary,
};

// Plain type on a flat block, like Learn on the homepage. No icons, and no
// lesson numbers: the list is already in order.
export default function LearnPage() {
  return (
    <div>
      <header className="border-t-[3px] border-[var(--color-gold)] pt-6">
        <h1 className="lesson-title">{section.title}</h1>
        <p className="mt-3 text-lg text-muted">{LEARN_TOPICS.length} free lessons, in order</p>
        <ProgressSummary kind="learn" ids={LEARN_TOPICS.map((t) => t.slug)} noun="lessons" className="mt-6 max-w-xl" hideWhenEmpty />
      </header>

      <ol className="lesson-slab mt-8 px-5 py-2 sm:px-8 sm:py-4">
        {LEARN_TOPICS.map((topic) => (
          <li key={topic.slug} className="border-t border-black/20 first:border-t-0">
            <Link
              href={`/learn/${topic.slug}`}
              className="group grid gap-x-10 gap-y-2 py-5 sm:py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_4.5rem] lg:items-baseline"
            >
              <h2 className="lesson-row-title decoration-2 underline-offset-[6px] group-hover:underline">{topic.title}</h2>
              <p className="text-base leading-relaxed text-[#5c4d2c]">{topic.summary}</p>
              <p className="flex items-center gap-3 text-sm font-semibold lg:flex-col lg:items-end lg:gap-1.5">
                {topic.readMinutes} min
                <DoneTick kind="learn" id={topic.slug} />
              </p>
            </Link>
          </li>
        ))}
      </ol>

      <p className="mt-8">
        <Link href="/strategies" className="btn btn-outline">
          See strategies
        </Link>
      </p>
    </div>
  );
}
