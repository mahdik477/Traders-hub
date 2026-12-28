import type { Metadata } from "next";
import Link from "next/link";
import { getSection } from "@/lib/sections";
import { strategies, strategiesInDisplayOrder } from "@/lib/strategies";
import StrategyDirectory from "@/components/StrategyDirectory";
import { ProgressSummary } from "@/components/ProgressBits";
import SectionTop from "@/components/blocks/SectionTop";

const section = getSection("strategies");

export const metadata: Metadata = {
  title: "Trading strategies explained, with practice charts",
  description:
    "Moving averages, RSI, chart patterns, order flow and more: what each trading strategy is and how it is traditionally traded, with a practice chart and a quiz.",
};

export default function StrategiesPage() {
  return (
    <div>
      <SectionTop
        title={section.title}
        fact="Practice charts and quizzes"
      />

      <div id="browse" className="mt-4 scroll-mt-20">
        <p className="meta max-w-2xl">
          Education only, not financial advice. The drawings show the shape of each idea, not real trades. All are
          open for now; some may become paid later. See the{" "}
          <Link href="/disclaimer" className="text-accent hover:underline">
            disclaimer
          </Link>
          .
        </p>
        <ProgressSummary kind="quiz" ids={strategies.map((s) => s.slug)} noun="quizzes" className="mt-4 max-w-xl" hideWhenEmpty />
        <div className="mt-6">
          <StrategyDirectory strategies={strategiesInDisplayOrder} />
        </div>
      </div>
    </div>
  );
}
