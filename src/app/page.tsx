import Link from "next/link";
import { SITE_NAME, getSection } from "@/lib/sections";
import { propFirms } from "@/lib/propfirms";
import { allAccounts } from "@/lib/propfirm-filters";
import { AFFILIATED_FIRM_ORDER } from "@/lib/listing-order";
import { courses } from "@/lib/courses";
import type { SignalMarket } from "@/lib/signal-group-types";
import { brokers } from "@/lib/brokers";
import { sortBrokers } from "@/lib/broker-filters";
import { memeCommunities } from "@/lib/memecoin-communities";
import { formatCommunityDate } from "@/lib/memecoin-community-types";
import { tools } from "@/lib/tools";
import { TOOL_CATEGORY_LABELS } from "@/lib/tool-types";
import { strategies } from "@/lib/strategies";
import { STRATEGY_CATEGORY_LABELS } from "@/lib/strategy-types";
import { LEARN_GROUPS } from "@/lib/learn-topics";
import MarketBackdrop from "@/components/home/MarketBackdrop";
import HomeSearch from "@/components/home/HomeSearch";
import { SectionLink, HomeSection } from "@/components/home/HomeSections";
import FeeSlider, { type FeeFirm } from "@/components/home/FeeSlider";
import StrategyDrawing from "@/components/blocks/StrategyDrawing";
import HomeLogo from "@/components/home/HomeLogo";
import styles from "@/components/home/home.module.css";
import { SITE_URL } from "@/lib/site-url";

// Wording rule for this page: no slogans, intro sentences or listing counts.
// Names, facts and the notes we have to show (commission, dates, made-up prices).

const FEE_SIZES = [5000, 10000, 25000, 50000, 100000];

const partnerFirms = AFFILIATED_FIRM_ORDER.map((id) => propFirms.find((firm) => firm.id === id)).filter((firm) => firm != null);

/** The account that costs least to enter, per size, at each partner firm.
 *  Entry fee only: later activation fees are free text in the data. */
const feeFirms: FeeFirm[] = partnerFirms.map((firm) => {
  const fees: FeeFirm["fees"] = {};
  for (const account of allAccounts(firm)) {
    const full = account.standardPrice ?? account.lowestPrice;
    if (full == null || !FEE_SIZES.includes(account.size)) continue;
    const promo = account.standardPrice != null ? account.promoPrice : null;
    const best = fees[account.size];
    if (best && (best.promo ?? best.full) <= (promo ?? full)) continue;
    const label = account.discountLabel;
    fees[account.size] = {
      full,
      promo,
      label: label ? label.charAt(0).toUpperCase() + label.slice(1) : null,
      monthly: account.monthly,
    };
  }
  return { id: firm.id, name: firm.name, logo: firm.logo, logoBg: firm.logoBg, currency: firm.currency, fees };
});

/** "19 Dec 2026", or "19 Dec 2026 to 20 Dec 2026" when dates differ. */
function dateSpan(dates: (string | null)[]): string | null {
  const sorted = dates.filter((d): d is string => d != null).sort();
  const first = formatCommunityDate(sorted[0]);
  const last = formatCommunityDate(sorted[sorted.length - 1]);
  if (!first || !last) return null;
  return first === last ? first : `${first} to ${last}`;
}

/** Market, its name, and what people trade in it. */
const MARKETS: [SignalMarket, string, string][] = [
  ["gold", "Gold", "XAU/USD"],
  ["forex-majors", "Forex majors", "EUR/USD, GBP/USD, USD/JPY"],
  ["forex-minors", "Forex minors", "EUR/GBP, GBP/JPY"],
  ["indices", "Indices", "NASDAQ, S&P 500"],
  ["crypto", "Crypto", "Bitcoin, Ethereum"],
  ["oil", "Oil", "Crude oil"],
  ["stocks-options", "Stocks", "Company shares and options"],
];
// Reddit groups about meme coins, picked by hand: no trade-call groups and
// none with a warning flag. Shown by size, which says nothing about quality.
const MEME_GROUPS = ["reddit-dogecoin", "reddit-satoshistreetbets", "reddit-shibarmy", "reddit-altcoin", "reddit-memecoins", "reddit-memecoinhub"];
const memeGroups = MEME_GROUPS.map((slug) => memeCommunities.find((group) => group.slug === slug))
  .filter((group) => group != null)
  .filter((group) => group.redFlags.length === 0)
  .sort((a, b) => (b.memberSortValue ?? 0) - (a.memberSortValue ?? 0));

/** "https://www.reddit.com/r/dogecoin/" → "r/dogecoin". */
const redditName = (url: string | null, name: string) => url?.match(/reddit\.com\/(r\/[^/?#]+)/i)?.[1] ?? name;

const onePerCategory = tools.filter((tool, i) => tool.logo && tools.findIndex((t) => t.logo && t.category === tool.category) === i).slice(0, 8);

// Free strategies whose drawings look clearly different from each other.
const SHOWN_STRATEGIES = ["moving-average-crossover", "support-and-resistance", "candlestick-reversal-basics", "bollinger-band-basics"];
const shownStrategies = SHOWN_STRATEGIES.map((slug) => strategies.find((strategy) => strategy.slug === slug))
  .filter((strategy) => strategy != null)
  .filter((strategy) => strategy.tier === "free");

const BROKER_KIND = { cfd: "CFD broker", stocks: "Stock broker", crypto: "Crypto exchange" };

export default function Home() {
  const feesChecked = dateSpan(partnerFirms.map((firm) => firm.lastVerified));
  const membersCounted = dateSpan(memeGroups.map((group) => group.memberCountAsOf));

  return (
    <div className={styles.home}>
      {/* Tells Google the site's name, so results say "TolaTrade", not the web address. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: `${SITE_URL}/` }),
        }}
      />
      <div className={styles.hero}>
        <MarketBackdrop />
        <h1 className={styles.siteName}>{SITE_NAME}</h1>
        <div className={styles.actions}>
          <HomeSearch />
          <Link href="/start-here" data-tour="start-here" className={styles.start}>
            Start here
          </Link>
        </div>
      </div>

      <ul className={styles.index}>
        <SectionLink title={getSection("learn").title} href="/learn" fact="Free lessons" />
        <SectionLink title={getSection("funded-accounts").title} href="/funded-accounts" fact="Paid tests and funded accounts" />
        <SectionLink title={getSection("courses").title} href="/courses" fact="Courses and providers" />
        <SectionLink title={getSection("signal-groups").title} href="/signal-groups" fact="Trade ideas on Telegram" />
        <SectionLink title={getSection("brokers").title} href="/brokers" fact="CFD, stock and crypto" />
        <SectionLink title={getSection("crypto").title} href="/crypto/communities" fact="Meme coin and crypto groups" />
        <SectionLink title={getSection("tools").title} href="/tools" fact="Charts, backtesting, hosting" />
        <SectionLink title={getSection("strategies").title} href="/strategies" fact="Practice charts and quizzes" />
      </ul>

      {/* The same order as the list above. */}
      <div className={styles.sections}>
        <HomeSection title={getSection("learn").title} href="/learn" all="All lessons">
          <div className={styles.lessons}>
            {LEARN_GROUPS.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.topics.map((topic) => (
                    <li key={topic.slug}>
                      <Link href={`/learn/${topic.slug}`}>
                        <b>{topic.shortTitle}</b>
                        <small>{topic.covers}</small>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </HomeSection>

        <HomeSection
          title={getSection("funded-accounts").title}
          href="/funded-accounts"
          all="All prop firms"
          note={`Three lowest first payments among our partners${feesChecked ? `, checked ${feesChecked}` : ""}. /mo is charged every month. Some firms charge more after you pass. Funded accounts are often simulated. Gold bar: what you pay first. Grey bar: the rest of the full price. We may earn commission.`}
        >
          <FeeSlider firms={feeFirms} sizes={FEE_SIZES} />
        </HomeSection>

        <HomeSection
          title={getSection("courses").title}
          href="/courses"
          all="All courses"
          note="In alphabetical order. We may earn commission on some."
        >
          <ul className={styles.logos}>
            {courses
              .filter((course) => course.logo)
              .slice(0, 8)
              .map((course) => (
                <li key={course.id}>
                  <Link href={`/courses/${course.id}`}>
                    <HomeLogo src={course.logo} dark={course.logoBg === "dark"} name={course.name} />
                    <b>{course.name}</b>
                  </Link>
                </li>
              ))}
          </ul>
        </HomeSection>

        <HomeSection
          title={getSection("signal-groups").title}
          href="/signal-groups"
          all="All groups"
          note="Trade ideas on Telegram. We don't check any group's results. We may earn commission on some."
        >
          <ul className={styles.markets}>
            {MARKETS.map(([market, label, traded]) => (
              <li key={market}>
                <Link href={`/signal-groups?market=${market}`}>
                  <b>{label}</b>
                  <small>{traded}</small>
                </Link>
              </li>
            ))}
          </ul>
        </HomeSection>

        <HomeSection title={getSection("brokers").title} href="/brokers" all="All brokers" note="Partners first. We may earn commission.">
          <ul className={styles.logos}>
            {sortBrokers(brokers, "name")
              .filter((broker) => broker.logo)
              .slice(0, 8)
              .map((broker) => (
                <li key={broker.id}>
                  <Link href={`/brokers/${broker.id}`}>
                    <HomeLogo src={broker.logo} dark={broker.logoBg === "dark"} name={broker.name} />
                    <span>
                      <b>{broker.name}</b>
                      <small>{BROKER_KIND[broker.category]}</small>
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </HomeSection>

        <HomeSection
          title={getSection("crypto").title}
          href="/crypto/communities"
          all="All crypto groups"
          note={`Six Reddit groups we picked, most subscribers first${membersCounted ? `, counted ${membersCounted}` : ""}. We don't run or verify these groups. A big group is not a reason to buy.`}
        >
          <ul className={styles.words}>
            {memeGroups.map((group) => (
              <li key={group.slug}>
                <Link href={`/crypto/communities/${group.slug}`}>{redditName(group.url, group.name)}</Link>
              </li>
            ))}
          </ul>
        </HomeSection>

        <HomeSection title={getSection("tools").title} href="/tools" all="All tools" note="A different kind each. We may earn commission.">
          <ul className={styles.logos}>
            {onePerCategory.map((tool) => (
              <li key={tool.slug}>
                <Link href={`/tools/${tool.slug}`}>
                  <HomeLogo src={tool.logo} name={tool.name} />
                  <span>
                    <b>{tool.name}</b>
                    <small>{TOOL_CATEGORY_LABELS[tool.category]}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </HomeSection>

        <HomeSection
          title={getSection("strategies").title}
          href="/strategies"
          all="All strategies"
          note="Some of the free ones. Drawings only, not real prices or results."
        >
          <ul className={styles.strategies}>
            {shownStrategies.map((strategy) => (
              <li key={strategy.slug}>
                <Link href={`/strategies/${strategy.slug}`}>
                  <StrategyDrawing slug={strategy.slug} />
                  <b>{strategy.name.replace(/ \(.*\)$/, "")}</b>
                  <small>{STRATEGY_CATEGORY_LABELS[strategy.category]}</small>
                </Link>
              </li>
            ))}
          </ul>
        </HomeSection>
      </div>
    </div>
  );
}
