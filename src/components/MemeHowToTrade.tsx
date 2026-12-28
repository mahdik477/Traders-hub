import Link from "next/link";
import { brokers } from "@/lib/brokers";
import {
  EXCHANGE_STEPS,
  MEME_COST_EXAMPLES,
  MEME_FEES_CHECKED,
  MEME_PLATFORM_GROUPS,
  MEME_TRADE_TERMS,
  WALLET_STEPS,
  roundTripFee,
  type MemeStep,
} from "@/lib/meme-trading";

const EU = ["AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK"];

const REGIONS: { name: string; countries: string[] }[] = [
  { name: "Argentina", countries: ["AR"] },
  { name: "Australia", countries: ["AU"] },
  { name: "Canada", countries: ["CA"] },
  { name: "European Union", countries: EU },
  { name: "Hong Kong", countries: ["HK"] },
  { name: "Indonesia", countries: ["ID"] },
  { name: "Japan", countries: ["JP"] },
  { name: "Mexico", countries: ["MX"] },
  { name: "South Africa", countries: ["ZA"] },
  { name: "South Korea", countries: ["KR"] },
  { name: "United Arab Emirates", countries: ["AE"] },
  { name: "United Kingdom", countries: ["GB"] },
  { name: "United States", countries: ["US"] },
];

// Read from the broker files, so this list follows the directory. An exchange
// that says it does not serve a country is left out of that country's row.
// Bullish is left out: its file notes the service is aimed at professional investors.
const NOT_FOR_BEGINNERS = ["bullish"];

const exchangesByRegion = REGIONS.map((region) => ({
  name: region.name,
  exchanges: brokers
    .filter(
      (broker) =>
        broker.category === "crypto" &&
        !NOT_FOR_BEGINNERS.includes(broker.id) &&
        broker.regulators.some(
          (r) => region.countries.includes(r.country) && !broker.countriesExcluded?.includes(r.country),
        ),
    )
    .sort((a, b) => a.name.localeCompare(b.name)),
})).filter((region) => region.exchanges.length > 0);

// The "nobody paid" line must never sit above an exchange that pays us.
const anyPaid = exchangesByRegion.some((region) => region.exchanges.some((broker) => broker.affiliateLink));

const link = "underline decoration-border-strong underline-offset-4 hover:text-accent";

export default function MemeHowToTrade() {
  return (
    <section id="how-to-trade" aria-labelledby="meme-how-heading" className="mt-14 scroll-mt-24">
      <h2 id="meme-how-heading" className="block-title">
        How to trade meme coins
      </h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
        How it works, not a suggestion to do it. Meme coins are extremely volatile and can lose their value in part or
        in full. You can lose everything you put in.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-2">
        <Route
          title="On an exchange"
          note="A company holds the coins for you. It lists older, larger meme coins such as Dogecoin, and few new ones."
          steps={EXCHANGE_STEPS}
        />
        <Route
          title="With your own wallet"
          note="You hold the coins and swap them yourself. This is where new meme coins trade, and where most of the scams are."
          steps={WALLET_STEPS}
        />
      </div>
      <p className="mt-6 text-base leading-7 text-muted">
        <a href="#meme-toolkit-heading" className={`inline-flex min-h-11 items-center text-foreground ${link}`}>
          What to check before you touch a new token
        </a>
      </p>

      <h3 className="section-title mt-10 text-2xl sm:text-3xl">Platforms people use</h3>
      <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
        A to Z in each group, not a ranking and not a recommendation.{" "}
        {anyPaid
          ? "We may earn a commission from some of the exchanges below."
          : "Nobody paid to be named here."}
      </p>

      <div className="mt-6 border-t border-border-strong py-5">
        <h4 className="text-lg font-semibold text-foreground">Exchanges</h4>
        <p className="mt-1 max-w-2xl text-base leading-7 text-muted">
          Where each one has a licence or registration recorded in our directory. A registration can be only an
          anti-money-laundering check, with no customer protection. Neither one vouches for a coin or means every service
          is open to you. Not every country is listed.{" "}
          <Link href="/brokers/crypto" className={`text-foreground ${link}`}>
            All crypto exchanges
          </Link>
        </p>
        <dl className="mt-3">
          {exchangesByRegion.map((region) => (
            <div
              key={region.name}
              className="grid grid-cols-1 gap-x-8 border-t border-border py-1.5 text-base md:grid-cols-[13rem_minmax(0,1fr)] md:items-center"
            >
              <dt className="text-muted">{region.name}</dt>
              <dd className="flex flex-wrap gap-x-6">
                {region.exchanges.map((broker) => (
                  <Link
                    key={broker.id}
                    href={`/brokers/${broker.id}`}
                    className={`inline-flex min-h-11 items-center font-medium text-foreground ${link}`}
                  >
                    {broker.name}
                  </Link>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {MEME_PLATFORM_GROUPS.map((group) => (
        <div key={group.title} className="border-t border-border-strong py-5">
          <h4 className="text-lg font-semibold text-foreground">{group.title}</h4>
          <p className="mt-1 max-w-2xl text-base leading-7 text-muted">{group.note}</p>
          <ul className="mt-3">
            {group.platforms.map((platform) => (
              <li
                key={platform.name}
                className="grid grid-cols-1 gap-x-8 gap-y-1 border-t border-border py-3 text-base leading-6 md:grid-cols-[9rem_minmax(0,1.3fr)_minmax(0,1.1fr)_minmax(0,1.1fr)]"
              >
                <span className="font-semibold text-foreground">{platform.name}</span>
                <span className="text-muted">{platform.does}</span>
                <span className="text-muted">
                  <span className="text-subtle">Networks: </span>
                  {platform.networks}
                </span>
                <span className="text-muted">
                  <span className="text-subtle">Fee: </span>
                  {platform.fee}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="meta max-w-2xl border-t border-border-strong pt-4">
        Fees read on {MEME_FEES_CHECKED}. Phantom, Jupiter, Raydium and pump.fun figures come from their own pages, the
        rest from published guides. They change, and the network’s fee is extra. We have not checked licences for the
        wallets, swap sites, launchpads and terminals. Many countries require one, some services are blocked in some
        places, and without a local licence you may have no customer protection. Your country’s financial regulator can
        tell you what is allowed.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-2">
        <div>
          <h3 className="section-title text-2xl sm:text-3xl">What the fees take</h3>
          <p className="mt-3 text-base leading-7 text-muted">
            Buying $100 and selling it straight back, if the price does not move. Network fees, card fees, slippage and
            price impact come on top.
          </p>
          <ul className="mt-4">
            {MEME_COST_EXAMPLES.map((example) => (
              <li
                key={example.route}
                className="flex items-baseline justify-between gap-6 border-t border-border py-3 text-base leading-6"
              >
                <span>
                  <span className="block font-medium text-foreground">{example.route}</span>
                  <span className="block text-muted">{example.parts}</span>
                </span>
                <span className="shrink-0 font-mono tabular-nums text-foreground">
                  ${roundTripFee(100, example.ratePct).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="section-title text-2xl sm:text-3xl">Words on the swap screen</h3>
          <StepList steps={MEME_TRADE_TERMS} />
        </div>
      </div>
    </section>
  );
}

function Route({ title, note, steps }: { title: string; note: string; steps: MemeStep[] }) {
  return (
    <div>
      <h3 className="section-title text-2xl sm:text-3xl">{title}</h3>
      <p className="mt-3 text-base leading-7 text-muted">{note}</p>
      <StepList steps={steps} ordered />
    </div>
  );
}

function StepList({ steps, ordered = false }: { steps: MemeStep[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <List className="mt-4">
      {steps.map((step, index) => (
        <li key={step.title} className="border-t border-border py-3">
          <p className="text-base font-semibold text-foreground">
            {ordered ? `${index + 1}. ` : ""}
            {step.title}
          </p>
          <p className="mt-1 text-base leading-7 text-muted">{step.body}</p>
        </li>
      ))}
    </List>
  );
}
