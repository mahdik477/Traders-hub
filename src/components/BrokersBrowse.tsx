import BrokerAccordion from "@/components/BrokerAccordion";
import BrokerCategoryEmpty from "@/components/BrokerCategoryEmpty";
import BrokerCategoryNav from "@/components/BrokerCategoryNav";
import BrokerDirectory from "@/components/BrokerDirectory";
import ScrollReveal from "@/components/ScrollReveal";
import { sortBrokers } from "@/lib/broker-filters";
import { brokers } from "@/lib/brokers";
import { BROKER_CATEGORY_DESCRIPTIONS, BROKER_CATEGORY_LABELS, type BrokerCategory } from "@/lib/broker-types";
import { SITE_NAME, getSection } from "@/lib/sections";
import PageIntro from "@/components/PageIntro";
import Link from "next/link";

const DIRECTORY_RISK = `${SITE_NAME} is a discovery and comparison platform for informational purposes only. We do not verify trading performance, accuracy or results, and nothing on this site is financial advice.`;

const CFD_RISK =
  "We do not score trading results. Trustpilot figures are that site's review scores, not a measure of trading results. Leverage on a card is the highest figure the broker advertises. It increases losses, and the cap you get depends on where you live.";

const faqs = [
  {
    q: "Why do fees for the same broker differ?",
    a: "Most of these brands are several companies. The one that holds your account depends on where you live, and that company sets the spread, the leverage cap and which regulator applies. Treat every figure here as a starting point and confirm it on the broker's own site.",
  },
  {
    q: "Do you rank brokers by results?",
    a: "No. Tola is a directory. We do not score win rate, accuracy or returns. Trustpilot numbers are that site's review scores, shown with a link back to the source.",
  },
];

const AFFILIATE =
  "Visit broker opens that broker's site in a new tab. When the listing has an affiliate link, the button uses it, and we may earn a commission if you sign up. It costs you nothing extra. The footer says the same.";

export default function BrokersBrowse({ category }: { category: BrokerCategory }) {
  const section = getSection("brokers");
  const listed = sortBrokers(
    brokers.filter((broker) => broker.category === category),
    "name",
  );
  return (
    <div className="pb-8">
      <PageIntro eyebrow="Trade your own money" title={section.title} lede={BROKER_CATEGORY_DESCRIPTIONS[category]} />

      <div className="mt-8 rounded-lg bg-surface-2 px-4 py-4 sm:px-5">
        <p className="text-[13px] leading-6 text-muted">{category === "cfd" ? CFD_RISK : DIRECTORY_RISK}</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2">
        <Link href="/brokers/find-my-broker" className="inline-flex min-h-11 items-center text-sm font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:text-accent">
          Find my broker
        </Link>
        <Link href="/brokers/cost-calculator" className="inline-flex min-h-11 items-center text-sm font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:text-accent">
          Cost calculator
        </Link>
      </div>

      <BrokerCategoryNav active={category} />

      <section aria-label={BROKER_CATEGORY_LABELS[category]} className="mt-16 sm:mt-20">
        {listed.length === 0 ? (
          <BrokerCategoryEmpty category={category} />
        ) : (
          <BrokerDirectory brokers={listed} />
        )}
      </section>

      <ScrollReveal className="mt-24 sm:mt-32 max-w-2xl">
        <section aria-labelledby="how-we-pick-heading">
          <h2 id="how-we-pick-heading" className="broker-heading text-xl font-semibold tracking-tight">
            Before you open an account
          </h2>
          <h3 className="mt-10 text-sm font-semibold text-foreground">Affiliate disclosure</h3>
          <p className="mt-3 text-sm leading-6 text-muted">{AFFILIATE}</p>
          <div className="mt-8 border-t border-border">
            {faqs.map((item) => (
              <BrokerAccordion key={item.q} title={item.q}>
                {item.a}
              </BrokerAccordion>
            ))}
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
