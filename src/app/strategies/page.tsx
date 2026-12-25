import type { Metadata } from "next";
import Link from "next/link";
import { getSection } from "@/lib/sections";
import { strategies, strategiesInDisplayOrder } from "@/lib/strategies";
import StrategyDirectory from "@/components/StrategyDirectory";
import { ProgressSummary } from "@/components/ProgressBits";
import PageIntro from "@/components/PageIntro";

const section = getSection("strategies");

export const metadata: Metadata = { title: section.title };

export default function StrategiesPage() {
  return (
    <div>
      <PageIntro
        size="lg"
        title={<>{section.title}</>}
        lede={<>{strategies.length} trading strategies explained step by step, each with a practice chart and a short quiz. All free for now.</>}
      />

      <div id="browse" className="mt-6 scroll-mt-20">
        <p className="meta max-w-2xl">
          These are lessons, not advice, and past performance does not indicate future results.{" "}
          <Link href="/disclaimer" className="underline hover:text-foreground">
            Disclaimer
          </Link>
        </p>
        <ProgressSummary kind="quiz" ids={strategies.map((s) => s.slug)} noun="quizzes" className="mt-4 max-w-xl" hideWhenEmpty />
        <div className="mt-6">
          <StrategyDirectory strategies={strategiesInDisplayOrder} />
        </div>
      </div>
    </div>
  );
}
