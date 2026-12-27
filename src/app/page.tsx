import Link from "next/link";
import { SITE_NAME, getSection } from "@/lib/sections";
import { propFirms } from "@/lib/propfirms";
import { allAccounts } from "@/lib/propfirm-filters";
import { AFFILIATED_FIRM_ORDER } from "@/lib/listing-order";
import { courses } from "@/lib/courses";
import { providers } from "@/lib/providers";
import { signalGroups } from "@/lib/signal-groups";
import type { SignalMarket } from "@/lib/signal-group-types";
import { brokers } from "@/lib/brokers";
import { sortBrokers } from "@/lib/broker-filters";
import { memeCommunities } from "@/lib/memecoin-communities";
import { formatCommunityDate } from "@/lib/memecoin-community-types";
import { tools } from "@/lib/tools";
import { TOOL_CATEGORY_LABELS } from "@/lib/tool-types";
import { strategies } from "@/lib/strategies";
import { LEARN_TOPICS } from "@/lib/learn-topics";
import Wordmark from "@/components/home/Wordmark";
import HomeSearch from "@/components/home/HomeSearch";
import { HomeTile, HomeBlock } from "@/components/home/HomeSections";
import FeeSlider, { type FeeFirm } from "@/components/home/FeeSlider";
import CandleDiagram from "@/components/home/CandleDiagram";
import CrossoverDrawing from "@/components/home/CrossoverDrawing";
import HomeLogo from "@/components/home/HomeLogo";
import styles from "@/components/home/home.module.css";

// Wording rule for this page: no slogans or intro sentences. Names, numbers
// and the notes we have to show (commission, dates, made-up prices).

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

const MARKETS: [SignalMarket, string][] = [
  ["gold", "Gold"],
  ["forex-majors", "Forex majors"],
  ["crypto", "Crypto"],
  ["indices", "Indices"],
  ["stocks-options", "Stocks"],
  ["oil", "Oil"],
  ["forex-minors", "Forex minors"],
];
const marketCounts = MARKETS.map(([market, label]) => ({
  market,
  label,
  count: signalGroups.filter((group) => group.markets.includes(market)).length,
})).sort((a, b) => b.count - a.count);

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

const BROKER_KIND = { cfd: "CFD broker", stocks: "Stock broker", crypto: "Crypto exchange" };
const brokerCount = (category: string) => brokers.filter((broker) => broker.category === category).length;

export default function Home() {
  const feesChecked = dateSpan(partnerFirms.map((firm) => firm.lastVerified));
  const membersCounted = dateSpan(memeGroups.map((group) => group.memberCountAsOf));
  const biggestMarket = Math.max(...marketCounts.map((m) => m.count));

  return (
    <div className={styles.home} data-home>
      <h1 className="sr-only">{SITE_NAME}</h1>
      <div className={styles.top}>
        <Wordmark text={SITE_NAME} />
      </div>
      <HomeSearch />

      <ul className={styles.tiles}>
        <HomeTile
          tone="ivory"
          title={getSection("learn").title}
          href="/learn"
          count={LEARN_TOPICS.length}
          fact="Free lessons"
          links={[
            { href: "/start-here", label: "Start here" },
            { href: "/glossary", label: "Glossary" },
          ]}
        />
        <HomeTile
          tone="gold"
          title={getSection("funded-accounts").title}
          href="/funded-accounts"
          count={propFirms.length}
          fact="Paid tests and funded accounts"
          links={[
            { href: "/funded-accounts/find-my-firm", label: "Find my firm" },
            { href: "/deals", label: "Promo codes" },
          ]}
        />
        <HomeTile
          tone="umber"
          title={getSection("courses").title}
          href="/courses"
          count={courses.length + providers.length}
          fact="Courses and providers"
          links={[
            { href: "/courses?free=yes", label: "Free" },
            { href: "/courses/compare", label: "Compare" },
          ]}
        />
        <HomeTile
          tone="sand"
          title={getSection("signal-groups").title}
          href="/signal-groups"
          count={signalGroups.length}
          fact="Trade ideas on Telegram"
          links={[
            { href: "/signal-groups?market=gold", label: "Gold" },
            { href: "/signal-groups?market=forex-majors", label: "Forex" },
            { href: "/signal-groups?market=crypto", label: "Crypto" },
          ]}
        />
        <HomeTile
          tone="ochre"
          title={getSection("brokers").title}
          href="/brokers"
          count={brokers.length}
          fact={`${brokerCount("cfd")} CFD, ${brokerCount("stocks")} stock, ${brokerCount("crypto")} crypto`}
          links={[
            { href: "/brokers/stocks", label: "Stocks" },
            { href: "/brokers/crypto", label: "Crypto" },
            { href: "/brokers/find-my-broker", label: "Find my broker" },
          ]}
        />
        <HomeTile
          tone="ink"
          title={getSection("crypto").title}
          href="/crypto/communities"
          count={memeCommunities.length}
          fact="Meme coin and crypto groups"
          links={[
            { href: "/crypto", label: "Coins" },
            { href: "/crypto/find-exchange", label: "Find an exchange" },
          ]}
        />
        <HomeTile
          tone="stone"
          title={getSection("tools").title}
          href="/tools"
          count={tools.length}
          fact="Charts, backtesting, hosting"
          links={[
            { href: "/tools?category=charting", label: "Charts" },
            { href: "/tools?category=backtesting", label: "Backtesting" },
            { href: "/tools?category=vps", label: "VPS" },
          ]}
        />
        <HomeTile
          tone="bronze"
          title={getSection("strategies").title}
          href="/strategies"
          count={strategies.length}
          fact="Each with a practice chart and a quiz"
          links={[
            { href: "/strategies?tier=free", label: "Free" },
            { href: "/strategies?level=beginner", label: "Beginner" },
          ]}
        />
      </ul>

      {/* The same order as the tiles above. */}
      <div className={styles.blocks}>
        <HomeBlock tone="ivory" title={getSection("learn").title} fact="Free lessons" href="/learn" all="See all lessons">
          <div className={styles.learn}>
            <CandleDiagram />
            <ol className={styles.lessons}>
              {LEARN_TOPICS.map((topic, i) => (
                <li key={topic.slug}>
                  <Link href={`/learn/${topic.slug}`}>
                    <b aria-hidden="true">{i + 1}</b>
                    {topic.title}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </HomeBlock>

        <HomeBlock
          tone="gold"
          title={getSection("funded-accounts").title}
          fact="Paid tests and funded accounts, often simulated"
          href="/funded-accounts"
          all="See all prop firms"
          note={`Three lowest first payments among our ${feeFirms.length} partners${feesChecked ? `, checked ${feesChecked}` : ""}. /mo is charged every month. Some firms charge more after you pass. Pale bar: full price. Dark bar: with the offer. We may earn commission.`}
        >
          <FeeSlider firms={feeFirms} sizes={FEE_SIZES} />
        </HomeBlock>

        <HomeBlock
          tone="umber"
          title={getSection("courses").title}
          fact="In alphabetical order"
          href="/courses"
          all="See all courses"
          note="First listed price, which may have changed. Other plans can cost more. We may earn commission on some."
        >
          <ul className={styles.pairs}>
            {courses
              .filter((course) => course.logo && course.pricing[0]?.price)
              .slice(0, 8)
              .map((course) => (
                <li key={course.id}>
                  <Link href={`/courses/${course.id}`}>
                    <HomeLogo src={course.logo} dark={course.logoBg === "dark"} name={course.name} />
                    <span>
                      <b>{course.name}</b>
                      <small>{course.pricing[0].price}</small>
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </HomeBlock>

        <HomeBlock
          tone="sand"
          title={getSection("signal-groups").title}
          fact="How many cover each market"
          href="/signal-groups"
          all="See all signal groups"
          note="Many cover more than one. We don't check their results. We may earn commission on some."
        >
          <ul className={styles.markets}>
            {marketCounts.map(({ market, label, count }) => (
              <li key={market}>
                <Link href={`/signal-groups?market=${market}`}>
                  <span>{label}</span>
                  <i aria-hidden="true">
                    <i style={{ width: `${(count / biggestMarket) * 100}%` }} />
                  </i>
                  <b>{count}</b>
                </Link>
              </li>
            ))}
          </ul>
        </HomeBlock>

        <HomeBlock
          tone="ochre"
          title={getSection("brokers").title}
          fact={`${brokerCount("cfd")} CFD, ${brokerCount("stocks")} stock, ${brokerCount("crypto")} crypto exchanges`}
          href="/brokers"
          all="See all brokers"
          note="Partners first. We may earn commission."
        >
          <ul className={styles.pairs}>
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
        </HomeBlock>

        <HomeBlock
          tone="ink"
          title={getSection("crypto").title}
          fact={`Meme coin and crypto groups: ${memeCommunities.filter((g) => g.platform === "reddit").length} on Reddit, ${memeCommunities.filter((g) => g.platform === "telegram").length} on Telegram`}
          href="/crypto/communities"
          all="See all crypto groups"
          note={`Six we picked, by Reddit subscribers${membersCounted ? `, ${membersCounted}` : ""}. We don't run or verify these groups. A big group is not a reason to buy.`}
        >
          <ul className={styles.groups}>
            {memeGroups.map((group) => (
              <li key={group.slug}>
                <Link href={`/crypto/communities/${group.slug}`}>
                  <b>{redditName(group.url, group.name)}</b>
                  {group.memberCount && <small>{group.memberCount.replace(/ subscribers$/, "")}</small>}
                </Link>
              </li>
            ))}
          </ul>
        </HomeBlock>

        <HomeBlock
          tone="stone"
          title={getSection("tools").title}
          fact="A different kind each"
          href="/tools"
          all="See all tools"
          note="We may earn commission."
        >
          <ul className={styles.pairs}>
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
        </HomeBlock>

        <HomeBlock
          tone="bronze"
          title={getSection("strategies").title}
          fact="Each with a practice chart and a quiz"
          href="/strategies"
          all="See all strategies"
          note="Moving average crossover. Made-up prices."
        >
          <CrossoverDrawing />
        </HomeBlock>
      </div>
    </div>
  );
}
