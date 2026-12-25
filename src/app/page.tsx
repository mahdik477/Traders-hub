import type { JSX } from "react";
import Link from "next/link";
import { sections } from "@/lib/sections";
import { propFirms } from "@/lib/propfirms";
import { courses } from "@/lib/courses";
import { providers } from "@/lib/providers";
import { brokers } from "@/lib/brokers";
import { tools } from "@/lib/tools";
import { signalGroups } from "@/lib/signal-groups";
import { strategies } from "@/lib/strategies";
import { LEARN_TOPICS } from "@/lib/learn-topics";
import { MAINSTREAM, MEMES } from "@/lib/crypto-coins";
import { allAccounts } from "@/lib/propfirm-filters";
import { AFFILIATED_FIRM_ORDER } from "@/lib/listing-order";
import { formatCheckedDate, homeFirmRows } from "@/lib/home-firms";
import FirmBadge from "@/components/FirmBadge";
import FaqDetails from "@/components/FaqDetails";
import HeroSearchButton from "@/components/hero/HeroSearchButton";
import TourLink from "@/components/TourLink";
import Price from "@/components/Price";
import { ChevronRightIcon } from "@/components/icons";

// The homepage, top to bottom: what the site is, a search box, a table of real
// prices, the sections as a plain list, the first lessons, and questions.
// Design rules for it live in DESIGN.md → "Plain look".

// "N" next to each section. Computed from the data at build time, so it stays
// right as files are added or removed.
const SECTION_COUNTS: Record<string, string> = {
  learn: `${LEARN_TOPICS.length} lessons`,
  "funded-accounts": `${propFirms.length} firms`,
  courses: `${courses.length + providers.length} courses`,
  "signal-groups": `${signalGroups.length} groups`,
  brokers: `${brokers.length} brokers`,
  crypto: `${MAINSTREAM.length + MEMES.length} coins`,
  tools: `${tools.length} tools`,
  strategies: `${strategies.length} strategies`,
};

const SECTION_LINES: Record<string, string> = {
  learn: "How trading works, from what a market is to managing risk. Free.",
  "funded-accounts": "Fees, account sizes, loss limits and profit splits for each firm.",
  courses: "What each course covers, what it costs and its reviews on Trustpilot or Whop.",
  "signal-groups": "Telegram groups sorted by market, price and language.",
  brokers: "Minimum deposits, platforms and regulators, for trading your own money.",
  crypto: "What the main coins are and their public prices.",
  tools: "Charting, backtesting, journals and hosting, with prices.",
  strategies: "Step-by-step guides with a practice chart and a quiz.",
};

const FAQ = [
  {
    q: "How do you make money?",
    a: "Some firms, brokers, courses and tools pay us a commission when you sign up through our links. In most sections those listings carry a Recommended badge. Every tool we list uses an affiliate link. Paid placements are labelled Sponsored.",
  },
  {
    q: "Why are some listings at the top?",
    a: "Listings we earn a commission from come first in most sections. The badge and the position tell you we have a partnership. They don't tell you a listing is better than the ones below it.",
  },
  {
    q: "Where do the prices come from?",
    a: "From each provider's own website. Prop firm and broker pages show the date we last checked. Prices and promo codes change, so look at the provider's page before you pay.",
  },
  {
    q: "Do you check anyone's trading results?",
    a: "No. We list prices, rules and terms. We don't check or score results, and nothing here is financial advice.",
  },
];

const FIRST_LESSONS = 4;

export default function Home(): JSX.Element {
  const rows = homeFirmRows(propFirms, AFFILIATED_FIRM_ORDER, allAccounts);

  return (
    <div className="max-w-6xl">
      <section aria-labelledby="hero-heading" className="max-w-3xl">
        <h1 id="hero-heading" className="home-title text-balance">
          Compare prop firms, brokers and courses before you pay
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Fees and rules for {propFirms.length} prop firms and {brokers.length} brokers, taken from
          their own websites. If you&apos;re new to trading, there are free lessons too.
        </p>
        <div className="mt-6">
          <HeroSearchButton />
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-x-5 text-sm">
          <Link href="/start-here" className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4" data-tour="start-here">
            New to trading? Start here
          </Link>
          <TourLink
            label="Take the 1-minute tour"
            className="inline-flex min-h-11 items-center text-muted underline underline-offset-4 hover:text-foreground"
          />
        </p>
      </section>

      <section aria-labelledby="prices-heading" className="mt-10 sm:mt-14">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 id="prices-heading" className="section-title">
              What a prop firm account costs
            </h2>
            <p className="meta mt-1 max-w-2xl">
              The lowest-priced account at the {rows.length} firms we partner with, in A to Z order. We may earn a
              commission if you sign up. Some firms charge another fee after you pass, so check the firm&apos;s page.
            </p>
          </div>
          <Link href="/funded-accounts" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">
            See all {propFirms.length} firms
          </Link>
        </div>

        <table className="home-prices mt-3 w-full text-left text-sm">
          <thead>
            <tr>
              <th scope="col">Firm</th>
              <th scope="col">Account size</th>
              <th scope="col">You keep up to</th>
              <th scope="col">Checked</th>
              <th scope="col">Price</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <th scope="row">
                  <Link href={`/funded-accounts/${r.id}`} className="flex min-h-11 items-center gap-3 font-semibold hover:text-accent">
                    <FirmBadge name={r.name} logo={r.logo} logoBg={r.logoBg} size="sm" />
                    <span>
                      {r.name}
                      <span className="block text-xs font-normal text-muted sm:hidden">
                        {r.size} account
                        {r.split != null ? `, keep up to ${r.split}%` : ""}
                      </span>
                    </span>
                  </Link>
                </th>
                <td>{r.size}</td>
                <td>{r.split != null ? `${r.split}%` : "Not stated"}</td>
                <td>{formatCheckedDate(r.checked)}</td>
                <td>
                  <span className="font-semibold tabular-nums">
                    <Price amount={r.full} from={r.currency} suffix={r.monthly ? "/month" : ""} />
                  </span>
                  {r.promo != null && (
                    <span className="block text-xs tabular-nums text-accent">
                      <Price amount={r.promo} from={r.currency} suffix={r.monthly ? "/month" : ""} /> {r.promoLabel}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 flex flex-wrap gap-x-5 text-sm">
          <Link href="/deals" className="inline-flex min-h-11 items-center text-muted underline underline-offset-4 hover:text-foreground">
            All promo codes
          </Link>
          <Link href="/funded-accounts/find-my-firm" className="inline-flex min-h-11 items-center text-muted underline underline-offset-4 hover:text-foreground">
            Find a firm in 5 questions
          </Link>
        </p>
      </section>

      <div className="mt-12 grid gap-12 sm:mt-16 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <section id="explore" aria-labelledby="explore-heading" className="scroll-mt-20">
          <h2 id="explore-heading" className="section-title">
            Everything on the site
          </h2>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {sections
              .filter((s) => s.status === "live")
              .map((s) => (
                <li key={s.slug}>
                  <Link href={`/${s.slug}`} className="group flex items-start justify-between gap-4 py-3.5">
                    <span className="min-w-0">
                      <span className="block font-semibold text-foreground group-hover:text-accent">{s.title}</span>
                      <span className="mt-0.5 block text-sm text-muted">{SECTION_LINES[s.slug] ?? s.summary}</span>
                    </span>
                    <span className="shrink-0 pt-0.5 text-sm tabular-nums text-subtle">{SECTION_COUNTS[s.slug]}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>

        <section aria-labelledby="lessons-heading">
          <h2 id="lessons-heading" className="section-title">
            Start with these lessons
          </h2>
          <ol className="mt-3 space-y-1">
            {LEARN_TOPICS.slice(0, FIRST_LESSONS).map((t, i) => (
              <li key={t.slug}>
                <Link href={`/learn/${t.slug}`} className="group flex min-h-11 items-baseline gap-3 py-2">
                  <span className="w-4 shrink-0 tabular-nums text-subtle">{i + 1}.</span>
                  <span className="flex-1 text-foreground underline decoration-border-strong underline-offset-4 group-hover:text-accent">
                    {t.title}
                  </span>
                  <span className="shrink-0 text-sm text-subtle">{t.readMinutes} min</span>
                </Link>
              </li>
            ))}
          </ol>
          <Link href="/learn" className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent">
            All {LEARN_TOPICS.length} lessons
            <ChevronRightIcon className="size-4" />
          </Link>
        </section>
      </div>

      <section aria-labelledby="faq-heading" className="mt-12 max-w-3xl sm:mt-16">
        <h2 id="faq-heading" className="section-title">
          Questions
        </h2>
        <div className="mt-3">
          <FaqDetails items={FAQ} />
        </div>
        <p className="meta mt-4">
          More about <Link href="/about" className="text-accent underline">who we are</Link> and the{" "}
          <Link href="/disclaimer" className="text-accent underline">full disclaimer</Link>.
        </p>
      </section>
    </div>
  );
}
