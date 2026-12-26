import type { ReactNode } from "react";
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
import HomePanels, { type HomePanel } from "@/components/home/HomePanels";
import FeeSlider, { type FeeFirm } from "@/components/home/FeeSlider";
import HomeLogo from "@/components/home/HomeLogo";
import { CandleDiagram, CrossoverDrawing } from "@/components/home/visuals";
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

const brokerCount = (category: string) => brokers.filter((broker) => broker.category === category).length;

function Panel({ count, fact, href, also, note, children }: {
  count: number;
  fact?: string;
  href: string;
  also?: { href: string; label: string };
  note?: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className={styles.head}>
        <div>
          <span className={styles.big}>{count}</span>
          {fact && <p className={styles.fact}>{fact}</p>}
        </div>
        <div className={styles.links}>
          <Link href={href} className={styles.go}>
            See all
          </Link>
          {also && (
            <Link href={also.href} className={styles.also}>
              {also.label}
            </Link>
          )}
        </div>
      </div>
      <div className={styles.view}>
        {children}
        {note && <p className={styles.note}>{note}</p>}
      </div>
    </>
  );
}

export default function Home() {
  const feesChecked = dateSpan(partnerFirms.map((firm) => firm.lastVerified));
  const membersCounted = dateSpan(memeGroups.map((group) => group.memberCountAsOf));
  const biggestMarket = Math.max(...marketCounts.map((m) => m.count));
  const courseCount = courses.length + providers.length;

  const panels: HomePanel[] = [
    {
      slug: "learn",
      title: getSection("learn").title,
      count: LEARN_TOPICS.length,
      tone: "ivory",
      body: (
        <Panel count={LEARN_TOPICS.length} fact="Free lessons" href="/learn" also={{ href: "/start-here", label: "Start here" }}>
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
        </Panel>
      ),
    },
    {
      slug: "funded-accounts",
      title: getSection("funded-accounts").title,
      count: propFirms.length,
      tone: "gold",
      body: (
        <Panel
          count={propFirms.length}
          fact="A paid test for a funded account, often simulated"
          href="/funded-accounts"
          also={{ href: "/deals", label: "Promo codes" }}
          note={`Lowest three entry fees of our ${feeFirms.length} partners${feesChecked ? `, checked ${feesChecked}` : ""}. /mo repeats monthly. Some firms charge more after you pass. Pale bar: full price. Dark bar: with the offer. We may earn commission.`}
        >
          <FeeSlider firms={feeFirms} sizes={FEE_SIZES} />
        </Panel>
      ),
    },
    {
      slug: "courses",
      title: getSection("courses").title,
      count: courseCount,
      tone: "umber",
      body: (
        <Panel count={courseCount} href="/courses" note="Six from A to Z. We may earn commission on some.">
          <ul className={styles.pairs}>
            {courses
              .filter((course) => course.logo && course.pricing[0]?.price)
              .slice(0, 6)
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
        </Panel>
      ),
    },
    {
      slug: "signal-groups",
      title: getSection("signal-groups").title,
      count: signalGroups.length,
      tone: "sand",
      body: (
        <Panel
          count={signalGroups.length}
          fact="Telegram groups that post trade ideas"
          href="/signal-groups"
          note="Groups per market. Many cover more than one. We don't check their results. We may earn commission on some."
        >
          <ul className={styles.markets}>
            {marketCounts.map(({ market, label, count }) => (
              <li key={market} style={{ "--tall": count / biggestMarket } as React.CSSProperties}>
                <Link href={`/signal-groups?market=${market}`}>
                  <b>{count}</b>
                  <i aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      ),
    },
    {
      slug: "brokers",
      title: getSection("brokers").title,
      count: brokers.length,
      tone: "ochre",
      body: (
        <Panel
          count={brokers.length}
          fact={`${brokerCount("cfd")} CFD, ${brokerCount("stocks")} stock, ${brokerCount("crypto")} crypto exchanges`}
          href="/brokers"
          note="Partners first. We may earn commission."
        >
          <ul className={styles.wall}>
            {sortBrokers(brokers, "name")
              .filter((broker) => broker.logo)
              .slice(0, 10)
              .map((broker) => (
                <li key={broker.id}>
                  <Link href={`/brokers/${broker.id}`}>
                    <HomeLogo src={broker.logo} dark={broker.logoBg === "dark"} name={broker.name} large />
                    {broker.name}
                  </Link>
                </li>
              ))}
          </ul>
        </Panel>
      ),
    },
    {
      slug: "crypto",
      title: getSection("crypto").title,
      count: memeCommunities.length,
      tone: "ink",
      body: (
        <Panel
          count={memeCommunities.length}
          fact={`Meme coin and crypto groups: ${memeCommunities.filter((g) => g.platform === "reddit").length} on Reddit, ${memeCommunities.filter((g) => g.platform === "telegram").length} on Telegram`}
          href="/crypto/communities"
          also={{ href: "/crypto", label: "Coins" }}
          note={`Reddit subscribers${membersCounted ? `, ${membersCounted}` : ""}. We don't run or check these groups. Not a reason to buy.`}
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
        </Panel>
      ),
    },
    {
      slug: "tools",
      title: getSection("tools").title,
      count: tools.length,
      tone: "stone",
      body: (
        <Panel count={tools.length} href="/tools" note="One of each kind. We may earn commission.">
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
        </Panel>
      ),
    },
    {
      slug: "strategies",
      title: getSection("strategies").title,
      count: strategies.length,
      tone: "bronze",
      body: (
        <Panel
          count={strategies.length}
          fact="Each with a practice chart and a quiz"
          href="/strategies"
          note="Moving average crossover. Made-up prices."
        >
          <CrossoverDrawing />
        </Panel>
      ),
    },
  ];

  return (
    <div className={styles.home}>
      <h1 className="sr-only">{SITE_NAME}</h1>
      <Wordmark text={SITE_NAME} />
      <HomeSearch />
      <HomePanels panels={panels} />
    </div>
  );
}
