import type { Metadata } from "next";
import Link from "next/link";
import { getSection } from "@/lib/sections";
import { strategies, strategiesInDisplayOrder } from "@/lib/strategies";
import StrategyDirectory from "@/components/StrategyDirectory";
import { PlayIcon, CheckIcon } from "@/components/icons";
import { ProgressSummary } from "@/components/ProgressBits";
import PageIntro from "@/components/PageIntro";

const section = getSection("strategies");

export const metadata: Metadata = { title: section.title };

export default function StrategiesPage() {
  return (
    <div>
      <PageIntro
        size="lg"
        eyebrow="Trading strategies"
        title={<>{section.title}</>}
        lede={<>{strategies.length} trading strategies explained in plain English — what each one is,
            how it&apos;s traditionally traded, and a live chart you can click on, right on the
            page. Never a claim that any of them will make you money.</>}
      >
        <div className="flex flex-wrap items-center gap-3">
            <a href="#browse" className="btn btn-primary">
              <PlayIcon className="size-4" />
              Browse all strategies
            </a>
            <Link href="/disclaimer" className="btn btn-outline">
              Read the disclaimer
            </Link>
          </div>
      </PageIntro>

      <div id="browse" className="mt-6 scroll-mt-20 border-t border-border pt-10">
        <h2 className="section-title flex items-center gap-2">
          <CheckIcon className="size-5 text-accent" />
          Browse the library
        </h2>
        <p className="meta mt-1.5 max-w-2xl">
          Educational write-ups only, never financial advice. The free tier is open to everyone;
          the rest is open too while we finish building the paid library — see the{" "}
          <Link href="/disclaimer" className="text-accent hover:underline">
            disclaimer
          </Link>{" "}
          for the full picture.
        </p>
        <ProgressSummary kind="quiz" ids={strategies.map((s) => s.slug)} noun="quizzes" className="mt-4 max-w-xl" />
        <div className="mt-6">
          <StrategyDirectory strategies={strategiesInDisplayOrder} />
        </div>
      </div>
    </div>
  );
}
