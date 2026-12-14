import Link from "next/link";
import BrokerAccordion from "@/components/BrokerAccordion";
import BrokerBackLink from "@/components/BrokerBackLink";
import BrokerLogo from "@/components/BrokerLogo";
import BrokerShowMore from "@/components/BrokerShowMore";
import OurChoiceBadge from "@/components/OurChoiceBadge";
import SaveButton from "@/components/SaveButton";
import UsingButton from "@/components/UsingButton";
import ScrollReveal from "@/components/ScrollReveal";
import TrackView from "@/components/TrackView";
import StickyVisitBar from "@/components/StickyVisitBar";
import VisitSiteLink from "@/components/VisitSiteLink";
import { depositLine, marketLine } from "@/lib/broker-facts";
import { brokerSuits } from "@/lib/broker-suits";
import { leverageLabel } from "@/lib/broker-filters";
import {
  BROKER_CATEGORY_LABELS,
  BROKER_CATEGORY_PATHS,
  brokerIsRecommended,
  brokerOutboundUrl,
  type BrokerView,
  type CostRow,
} from "@/lib/broker-types";
import { PLATFORMS } from "@/lib/platforms";

export default function BrokerProfile({ broker }: { broker: BrokerView }) {
  const visitHref = brokerOutboundUrl(broker);
  const deposit = depositLine(broker);
  const leverage = leverageLabel(broker);

  return (
    <article className="pb-28">
      <TrackView kind="broker" id={broker.id} />
      <header>
        <BrokerBackLink />
        <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <BrokerLogo name={broker.name} logo={broker.logo} logoBg={broker.logoBg} size="md" priority />
            <h1 className="page-title mt-6">{broker.name}</h1>
            {brokerIsRecommended(broker) && (
              <div className="mt-3">
                <OurChoiceBadge compact />
              </div>
            )}
            <p className="meta mt-3">
              <Link href={BROKER_CATEGORY_PATHS[broker.category]} className="hover:text-foreground hover:underline">
                {BROKER_CATEGORY_LABELS[broker.category]}
              </Link>
              {broker.founded != null && <span> · Since {broker.founded}</span>}
            </p>
            {broker.tagline && <p className="mt-4 max-w-xl text-base leading-7 text-muted">{broker.tagline}</p>}
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <SaveButton kind="broker" id={broker.id} name={broker.name} variant="label" className="w-full sm:w-auto" />
            <UsingButton kind="broker" id={broker.id} name={broker.name} className="w-full sm:w-auto" />
            {visitHref && (
              <VisitSiteLink
                href={visitHref}
                firmName={broker.name}
                label="Visit broker"
                sponsored={broker.affiliateLink != null}
                className="w-full sm:w-auto"
              />
            )}
          </div>
        </div>

        <KeyFacts broker={broker} deposit={deposit} leverage={leverage} />
      </header>

      {broker.about && (
        <ScrollReveal className="mt-24 sm:mt-32">
          <section aria-labelledby="overview-heading" className="max-w-2xl scroll-mt-28">
            <h2 id="overview-heading" className="broker-heading text-xl font-semibold tracking-tight">
              Overview
            </h2>
            <div className="mt-6">
              <BrokerShowMore text={broker.about} />
            </div>
            {broker.markets.length > 0 && (
              <p className="mt-6 text-sm leading-6 text-muted">
                <span className="font-medium text-foreground">Markets named. </span>
                {marketLine(broker)}
              </p>
            )}
            {broker.headquarters && (
              <p className="mt-3 text-sm leading-6 text-muted">
                <span className="font-medium text-foreground">Headquarters. </span>
                {broker.headquarters}
              </p>
            )}
            {broker.trustpilot && (
              <p className="mt-6 text-sm leading-6 text-muted">
                Trustpilot {broker.trustpilot.rating.toFixed(1)} / 5
                {broker.trustpilot.reviewCount != null &&
                  ` · ${broker.trustpilot.reviewCount.toLocaleString("en-US")} reviews`}
                {broker.trustpilot.url && (
                  <>
                    {" "}
                    ·{" "}
                    <a href={broker.trustpilot.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
                      Source
                    </a>
                  </>
                )}
                . Trustpilot&apos;s review score. It is not a measure of trading results.
              </p>
            )}
          </section>
        </ScrollReveal>
      )}

      {(broker.regulators.length > 0 || broker.companyRegistration) && (
        <ScrollReveal className="mt-24 sm:mt-32">
          <section aria-labelledby="regulation-heading" className="max-w-2xl scroll-mt-28">
            <h2 id="regulation-heading" className="broker-heading text-xl font-semibold tracking-tight">
              {broker.regulators.length > 0 ? "Regulation" : "Registration"}
            </h2>
            {broker.companyRegistration && (
              <p className="mt-6 text-sm leading-6 text-foreground">Company registration: {broker.companyRegistration}</p>
            )}
            {broker.regulators.length > 0 && (
              <ul className="mt-6 border-t border-border">
                {broker.regulators.map((regulator) => (
                  <li
                    key={`${regulator.regulator}-${regulator.country}-${regulator.entity ?? ""}`}
                    className="grid gap-1 border-b border-border py-4 sm:grid-cols-[14rem_1fr] sm:items-baseline sm:gap-8"
                  >
                    <p className="text-sm font-medium text-foreground">
                      {regulator.regulator}
                      <span className="ml-2 font-normal text-subtle">{regulator.country}</span>
                    </p>
                    <div className="text-sm leading-6 text-muted">
                      {regulator.entity && <p>{regulator.entity}</p>}
                      {regulator.licenceNumber && <p>Licence {regulator.licenceNumber}</p>}
                      {regulator.tier && <p>{regulator.tier === "tier-1" ? "Tier-1 list" : "Offshore list"}</p>}
                      {regulator.registerUrl && (
                        <a href={regulator.registerUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
                          Regulator register
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {broker.regulatorsNote && (
              <BrokerAccordion title={broker.regulators.length > 0 ? "How the licences differ" : "About this registration"}>
                {broker.regulatorsNote}
              </BrokerAccordion>
            )}
          </section>
        </ScrollReveal>
      )}

      {broker.plans.length > 0 && (
        <ScrollReveal className="mt-24 sm:mt-32">
          <section aria-labelledby="accounts-heading" className="max-w-2xl scroll-mt-28">
            <h2 id="accounts-heading" className="broker-heading text-xl font-semibold tracking-tight">
              Accounts
            </h2>
            <p className="mt-4 text-sm leading-6 text-muted">
              Open an account type to read the note from its listing. Prices and rules change, and they depend on
              where you live.
            </p>
            <div className="mt-6 border-t border-border">
              {broker.plans.map((plan) => (
                <BrokerAccordion key={plan.name} title={plan.name} meta={plan.price}>
                  {plan.billingNote ?? "No further note in the listing."}
                </BrokerAccordion>
              ))}
            </div>
          </section>
        </ScrollReveal>
      )}

      {broker.platforms.length > 0 && (
        <ScrollReveal className="mt-24 sm:mt-32">
          <section aria-labelledby="platforms-heading" className="max-w-2xl scroll-mt-28">
            <h2 id="platforms-heading" className="broker-heading text-xl font-semibold tracking-tight">
              Platforms
            </h2>
            <ul className="mt-6 border-t border-border">
              {broker.platforms.map((name) => {
                const info = PLATFORMS[name];
                return (
                  <li key={name} className="flex items-center justify-between gap-4 border-b border-border py-3.5">
                    <span className="text-sm font-medium text-foreground">{name}</span>
                    {info && (
                      <a
                        href={info.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-2 hover:text-foreground"
                      >
                        Site
                        <span className="sr-only"> for {name}</span>
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </ScrollReveal>
      )}

      {(broker.costs.length > 0 || broker.otherFees.length > 0 || broker.leverage.length > 0) && (
        <ScrollReveal className="mt-24 sm:mt-32">
          <section aria-labelledby="fees-heading" className="max-w-2xl scroll-mt-28">
            <h2 id="fees-heading" className="broker-heading text-xl font-semibold tracking-tight">
              Fees and leverage
            </h2>
            {broker.costsNote && <p className="mt-4 text-sm leading-6 text-muted">{broker.costsNote}</p>}
            <p className="mt-4 border-l border-border-strong pl-4 text-sm leading-6 text-foreground">
              <span className="font-semibold">Risk warning. </span>
              {broker.leverageNote}
            </p>
            <div className="mt-6 border-t border-border">
              {broker.costs.map((group) => (
                <BrokerAccordion key={group.title} title={group.title}>
                  <FeeRows rows={group.rows} />
                </BrokerAccordion>
              ))}
              {broker.leverage.length > 0 && (
                <BrokerAccordion title="Leverage by product">
                  <FeeRows rows={broker.leverage.map((row) => ({ label: row.market, value: row.value, note: row.note }))} />
                </BrokerAccordion>
              )}
              {broker.otherFees.length > 0 && (
                <BrokerAccordion title="Other fees">
                  <FeeRows rows={broker.otherFees} />
                </BrokerAccordion>
              )}
              {broker.promotions && (
                <BrokerAccordion title="Published offer">
                  {broker.promotions} Offers change often and depend on where you live. Check the broker&apos;s site
                  before you rely on one.
                </BrokerAccordion>
              )}
            </div>
          </section>
        </ScrollReveal>
      )}

      {(broker.uaeEntity || broker.countriesExcluded || broker.countriesAccepted || broker.islamicConditions) && (
        <ScrollReveal className="mt-24 sm:mt-32">
          <section aria-labelledby="where-heading" className="max-w-2xl scroll-mt-28">
            <h2 id="where-heading" className="broker-heading text-xl font-semibold tracking-tight">
              Where the account is offered
            </h2>
            {broker.uaeEntity && (
              <p className="mt-6 text-sm leading-6 text-muted">
                <span className="font-medium text-foreground">UAE entity named by the broker. </span>
                {broker.uaeEntity}
              </p>
            )}
            {broker.uaeLicence && (
              <p className="mt-3 text-sm leading-6 text-muted">
                <span className="font-medium text-foreground">UAE licence named. </span>
                {broker.uaeLicence}
              </p>
            )}
            {broker.countriesAccepted && broker.countriesAccepted.length > 0 && (
              <p className="mt-3 text-sm leading-6 text-muted">
                <span className="font-medium text-foreground">Countries the page accepts. </span>
                {broker.countriesAccepted.join(", ")}
              </p>
            )}
            {broker.countriesExcluded && broker.countriesExcluded.length > 0 && (
              <p className="mt-3 text-sm leading-6 text-muted">
                <span className="font-medium text-foreground">Countries the page excludes. </span>
                {broker.countriesExcluded.join(", ")}
              </p>
            )}
            {broker.islamicConditions && (
              <p className="mt-3 text-sm leading-6 text-muted">
                <span className="font-medium text-foreground">Islamic account. </span>
                {broker.islamicConditions}
              </p>
            )}
          </section>
        </ScrollReveal>
      )}

      <ScrollReveal className="mt-24 sm:mt-32">
        <p className="max-w-2xl text-sm leading-6 text-muted">
          Fees, leverage and offers change often and can depend on where you live. We last checked these figures
          against the broker&apos;s own pages and the notes in its data file.{" "}
          {broker.spotSwap
            ? "Confirm them there before you send any crypto."
            : "Confirm them there before you open an account."}
        </p>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-muted">This page is not financial advice.</p>
      </ScrollReveal>

      <StickyVisitBar
        courseName={broker.name}
        logo={broker.logo}
        logoBg={broker.logoBg}
        price={broker.minDeposit != null ? `Min. deposit ${deposit}` : deposit}
        visitHref={visitHref}
        visitLabel="Visit broker"
        visitSponsored={broker.affiliateLink != null}
        wideLogo
        quiet
      />
    </article>
  );
}

function KeyFacts({ broker, deposit, leverage }: { broker: BrokerView; deposit: string; leverage: string }) {
  const facts = [
    broker.minDeposit != null || broker.depositLabel ? { label: "Min. deposit", value: deposit } : null,
    leverage !== "Not listed" ? { label: "Leverage", value: leverage } : null,
    broker.regulators.length ? { label: "Regulators", value: broker.regulators.map((r) => r.regulator).join(", ") } : null,
    broker.allInEurusd != null ? { label: "EUR/USD round trip", value: `$${broker.allInEurusd.toLocaleString("en-US")}` } : null,
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact));
  const suits = brokerSuits(broker);
  if (!facts.length) {
    return <p className="meta mt-10">Not published on the pages we checked.</p>;
  }
  return (
    <>
      {suits.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-1.5">
          {suits.map((suit) => (
            <li key={suit.id}>
              <span className="inline-flex items-center rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted">
                {suit.label}
              </span>
            </li>
          ))}
        </ul>
      )}
      <dl className="mt-6 grid grid-cols-2 border-y border-border sm:grid-cols-3">
        {facts.slice(0, 3).map((fact, index) => (
          <Stat key={fact.label} label={fact.label} value={fact.value} ruled={index > 0} />
        ))}
      </dl>
    </>
  );
}

function Stat({ label, value, ruled = false }: { label: string; value: string; ruled?: boolean }) {
  return (
    <div className={`min-w-0 px-3 py-5 first:pl-0 last:pr-0 sm:px-6 sm:first:pl-0 ${ruled ? "border-l border-border" : ""}`}>
      <dt className="eyebrow">{label}</dt>
      <dd className="mt-2 text-sm font-semibold leading-5 text-foreground sm:text-base">{value}</dd>
    </div>
  );
}

function FeeRows({ rows }: { rows: CostRow[] }) {
  return (
    <dl className="divide-y divide-border">
      {rows.map((row) => (
        <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
          <dt className="text-foreground">{row.label}</dt>
          <dd>
            <p className="font-medium text-foreground">{row.value}</p>
            {row.note && <p className="mt-1 text-[13px] leading-5">{row.note}</p>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
