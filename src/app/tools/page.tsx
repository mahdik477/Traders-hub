import type { Metadata } from "next";
import ToolDirectory from "@/components/ToolDirectory";
import { getSection } from "@/lib/sections";
import { tools } from "@/lib/tools";
import PageIntro from "@/components/PageIntro";

const section = getSection("tools");

export const metadata: Metadata = {
  title: section.title,
  description: section.summary,
};

const faqs = [
  {
    q: "Do you rank tools by results?",
    a: "No. This is a directory. We do not score accuracy, returns or how often a tool's users make money. Tools are grouped by type. Inside a type we set some positions by hand, then sort by name.",
  },
  {
    q: "Why is a price missing?",
    a: "We only print a price we could read on the tool's own site. If the page was blocked, promotional, or showed figures we could not match to a plan, the price is left blank. Check the provider before you pay.",
  },
  {
    q: "Where does Visit tool go?",
    a: "It opens that tool through our affiliate link, and we may earn a commission if you sign up or buy. The footer says the same. Every tool on this page has one of those links.",
  },
];

export default function ToolsPage() {
  return (
    <>
      <PageIntro title={<>{section.title}</>} lede={<>Compare the tools traders use, like charts, journals, backtesting and hosting.</>} />

      <p className="meta mt-3 max-w-2xl">
        Every tool here uses an affiliate link, so we may earn a commission. Prices come from each tool&apos;s own site
        on the date shown in its listing, so they may have changed. Taxes may be added at checkout.
      </p>

      <div className="mt-8">
        <ToolDirectory tools={tools} />
      </div>

      <section aria-labelledby="tool-faq-heading" className="mt-14 max-w-2xl border-t border-border pt-8">
        <h2 id="tool-faq-heading" className="section-title">
          How to read this page
        </h2>
        <div className="mt-4 divide-y divide-border">
          {faqs.map((item) => (
            <details key={item.q} className="group py-3">
              <summary className="cursor-pointer list-none font-medium text-foreground [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-4">
                  {item.q}
                  <span aria-hidden="true" className="text-muted transition-transform duration-200 group-open:rotate-45">
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
