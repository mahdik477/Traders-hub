import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import SignalGroupRiskDisclaimer from "@/components/SignalGroupRiskDisclaimer";
import SignalGroupStage from "@/components/SignalGroupStage";
import { signalGroups } from "@/lib/signal-groups";
import { getSection } from "@/lib/sections";

const section = getSection("signal-groups");

export const metadata: Metadata = {
  title: section.title,
  description: section.summary,
};

const faqs = [
  {
    q: "How is the list ordered?",
    a: "The group we recommend comes first, then an order we set by hand, then by name. You can also sort by name or member count. None of it is based on trading results, because we don't check them.",
  },
  {
    q: "What does Join open?",
    a: "The group's own chat on Telegram.",
  },
  {
    q: "Why might a group be missing?",
    a: "We haven't added it yet, or it didn't meet our listing rules: no guaranteed-return language, no pressure to deposit more, and a free option or a trial.",
  },
];

export default function SignalGroupsPage() {
  return (
    <>
      <SignalGroupStage groups={signalGroups} lede="Find Telegram groups that share trade ideas. Filter by market, price and language." />

      <section aria-labelledby="signal-faq-heading" className="mt-16 grid grid-cols-1 gap-6 border-t border-border pt-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <h2 id="signal-faq-heading" className="text-base font-semibold tracking-tight text-foreground">
            Questions
          </h2>
        </div>
        <div className="divide-y divide-border lg:col-span-8">
          {faqs.map((item) => (
            <details key={item.q} className="group py-3">
              <summary className="cursor-pointer list-none font-medium text-foreground [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-4">
                  {item.q}
                  <ChevronDown
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted transition-transform duration-200 motion-reduce:transition-none group-open:rotate-180"
                  />
                </span>
              </summary>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <SignalGroupRiskDisclaimer className="mt-10" />
    </>
  );
}
