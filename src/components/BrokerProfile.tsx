import type { ReactNode } from "react";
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
  const facts = keyFacts(broker, deposit, leverage);
  const suits = brokerSuits(broker);
  const hasOverview = Boolean(broker.about || broker.markets.length || broker.headquarters || broker.trustpilot);
  const hasRegulation = broker.regulators.length > 0 || Boolean(broker.companyRegistration);
  const hasWhere = Boolean(
    broker.uaeEntity || broker.countriesExcluded || broker.countriesAccepted || broker.islamicConditions || broker.uaeLicence,
  );
  const hasFees = broker.costs.length > 0 || broker.otherFees.length > 0 || broker.leverage.length > 0;
  const hasRail = facts.length > 0 || suits.length > 0 || hasRegulation || broker.plans.length > 0 || broker.platforms.length > 0 || Boolean(visitHref);

  return (
    <article className="pb-28">
      <TrackView kind="broker" id={broker.id} />
      <header>
        <BrokerBackLink />
        <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-3xl">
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
            {broker.tagline && <p className="mt-4 max-w-2xl text-base leading-7 text-muted">{broker.tagline}</p>}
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
      </header>

      <div
        className={
          hasRail
            ? "mt-10 flex flex-col gap-10 lg:mt-12 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(16.75rem,19rem)] lg:items-start lg:gap-x-8 lg:gap-y-0 xl:grid-cols-[minmax(0,40rem)_minmax(20rem,1fr)] xl:gap-x-12 2xl:grid-cols-[minmax(0,44rem)_minmax(24rem,1fr)] 2xl:gap-x-16"
            : "mt-10 flex flex-col gap-10 lg:mt-12"
        }
      >
        {hasRail && (
          <aside className="contents lg:col-start-2 lg:row-start-1 lg:grid lg:min-w-0 lg:grid-cols-1 lg:content-start lg:gap-4 2xl:grid-cols-2 min-[2200px]:grid-cols-3">
              {(facts.length > 0 || suits.length > 0) && (
                <SideCard title="Key facts" headingId="key-facts-heading" className="order-1 lg:order-none 2xl:col-span-2 min-[2200px]:col-span-3">
                  {suits.length > 0 && (
                    <ul className="mb-4 flex flex-wrap gap-1.5">
                      {suits.map((suit) => (
                        <li key={suit.id}>
                          <span className="inline-flex items-center rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted">
                            {suit.label}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {facts.length > 0 ? (
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
                      {facts.map((fact) => (
                        <div key={fact.label} className="min-w-0">
                          <dt className="eyebrow">{fact.label}</dt>
                          <dd className="mt-2 text-sm font-semibold leading-5 text-foreground">{fact.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className="meta">Not published on the pages we checked.</p>
                  )}
                </SideCard>
              )}

              {hasRegulation && (
                <SideCard
                  title={broker.regulators.length > 0 ? "Regulation" : "Registration"}
                  headingId="regulation-heading"
                  className="order-3 lg:order-none"
                >
                  {broker.companyRegistration && (
                    <p className="text-sm leading-6 text-foreground">Company registration: {broker.companyRegistration}</p>
                  )}
                  {broker.regulators.length > 0 && (
                    <ul className={broker.companyRegistration ? "mt-4 border-t border-border" : "border-t border-border"}>
                      {broker.regulators.map((regulator) => (
                        <li
                          key={`${regulator.regulator}-${regulator.country}-${regulator.entity ?? ""}`}
                          className="border-b border-border py-3"
                        >
                          <p className="text-sm font-medium text-foreground">
                            {regulator.regulator}
                            <span className="ml-2 font-normal text-subtle">{regulator.country}</span>
                          </p>
                          <div className="mt-1 text-sm leading-6 text-muted">
                            {regulator.entity && <p>{regulator.entity}</p>}
                            {regulator.licenceNumber && <p>Licence {regulator.licenceNumber}</p>}
                            {regulator.tier && <p>{regulator.tier === "tier-1" ? "Tier-1 list" : "Offshore list"}</p>}
                            {regulator.registerUrl && (
                              <a
                                href={regulator.registerUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline underline-offset-2 hover:text-foreground"
                              >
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
                </SideCard>
              )}

              {broker.plans.length > 0 && (
                <SideCard title="Accounts" headingId="accounts-heading" className="order-4 lg:order-none">
                  <p className="text-sm leading-6 text-muted">
                    Open an account type to read the note from its listing. Prices and rules change, and they depend on
                    where you live.
                  </p>
                  <div className="mt-3 border-t border-border">
                    {broker.plans.map((plan) => (
                      <BrokerAccordion key={plan.name} title={plan.name} meta={plan.price}>
                        {plan.billingNote ?? "No further note in the listing."}
                      </BrokerAccordion>
                    ))}
                  </div>
                </SideCard>
              )}

              {broker.platforms.length > 0 && (
                <SideCard title="Platforms" headingId="platforms-heading" className="order-5 lg:order-none">
                  <ul className="border-t border-border">
                    {broker.platforms.map((name) => {
                      const info = PLATFORMS[name];
                      return (
                        <li key={name} className="flex items-center justify-between gap-4 border-b border-border py-3">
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
                </SideCard>
              )}

              {visitHref && (
                <SideCard title="Visit broker" headingId="visit-broker-heading" className="order-9 hidden lg:order-none lg:block 2xl:col-span-2 min-[2200px]:col-span-3">
                  {deposit !== "Not listed" && <p className="text-sm leading-6 text-muted">Min. deposit {deposit}</p>}
                  <VisitSiteLink
                    href={visitHref}
                    firmName={broker.name}
                    label="Visit broker"
                    sponsored={broker.affiliateLink != null}
                    className={`${deposit !== "Not listed" ? "mt-4" : ""} w-full sm:w-auto`}
                  />
                </SideCard>
              )}
          </aside>
        )}

        <div className="contents lg:col-start-1 lg:row-start-1 lg:flex lg:min-w-0 lg:flex-col lg:gap-14">
          {hasOverview && (
            <ScrollReveal className="order-2 scroll-mt-28 lg:order-none">
              <section aria-labelledby="overview-heading">
                <h2 id="overview-heading" className="broker-heading text-xl font-semibold tracking-tight">
                  Overview
                </h2>
                {broker.about && (
                  <div className="mt-6">
                    <BrokerShowMore text={broker.about} />
                  </div>
                )}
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
                        <a
                          href={broker.trustpilot.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2 hover:text-foreground"
                        >
                          Source
                        </a>
                      </>
                    )}
                  </p>
                )}
              </section>
            </ScrollReveal>
          )}

          {hasFees && (
            <ScrollReveal className="order-6 scroll-mt-28 lg:order-none">
              <section aria-labelledby="fees-heading">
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

          {hasWhere && (
            <ScrollReveal className="order-7 scroll-mt-28 lg:order-none">
              <section aria-labelledby="where-heading">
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

          <ScrollReveal className="order-8 lg:order-none">
            <div>
              <p className="text-sm leading-6 text-muted">
                Fees, leverage and offers change often and can depend on where you live. We last checked these figures
                against the broker&apos;s own pages and the notes in its data file.{" "}
                {broker.spotSwap
                  ? "Confirm them there before you send any crypto."
                  : "Confirm them there before you open an account."}
              </p>
              <p className="mt-4 text-sm leading-6 text-muted">This page is not financial advice.</p>
            </div>
          </ScrollReveal>
        </div>
      </div>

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

function SideCard({
  title,
  headingId,
  className = "",
  children,
}: {
  title: string;
  headingId: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={headingId} className={`scroll-mt-28 rounded-2xl border border-border bg-surface p-4 sm:p-5 ${className}`}>
      <h2 id={headingId} className="broker-heading text-base font-semibold tracking-tight">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function keyFacts(broker: BrokerView, deposit: string, leverage: string): { label: string; value: string }[] {
  return [
    broker.minDeposit != null || broker.depositLabel ? { label: "Min. deposit", value: deposit } : null,
    leverage !== "Not listed" ? { label: "Leverage", value: leverage } : null,
    broker.regulators.length ? { label: "Regulators", value: broker.regulators.map((r) => r.regulator).join(", ") } : null,
    broker.allInEurusd != null ? { label: "EUR/USD round trip", value: `$${broker.allInEurusd.toLocaleString("en-US")}` } : null,
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact));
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
