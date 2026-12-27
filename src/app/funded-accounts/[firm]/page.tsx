import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { BackToFirmsLink, FirmPricingFromFilters } from "@/components/FirmPageFromFilters";
import FirmBadge from "@/components/FirmBadge";
import PropFirmNotes from "@/components/PropFirmNotes";
import PropFirmReviews from "@/components/PropFirmReviews";
import SaveButton from "@/components/SaveButton";
import UsingButton from "@/components/UsingButton";
import TrackView from "@/components/TrackView";
import AlertOptIn from "@/components/AlertOptIn";
import OurChoiceBadge from "@/components/OurChoiceBadge";
import Link from "next/link";
import { CalculatorIcon, GridIcon, TagIcon } from "@/components/icons";
import { MARKET_LABELS } from "@/lib/propfirm-types";
import VisitSiteLink from "@/components/VisitSiteLink";
import CheckedDate from "@/components/CheckedDate";
import { firmVisit } from "@/lib/firm-visit";
import { formatDate } from "@/components/PropFirmReviews";
import { defaultPlanFor, plansToQuery } from "@/lib/propfirm-compare";
import { getPropFirm, propFirms } from "@/lib/propfirms";
import { getSection } from "@/lib/sections";

// One page per firm data file, e.g. /funded-accounts/ftmo. Built ahead of
// time; any other address shows "not found".
export const dynamicParams = false;

export function generateStaticParams() {
  return propFirms.map((f) => ({ firm: f.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/funded-accounts/[firm]">): Promise<Metadata> {
  const firm = getPropFirm((await params).firm);
  if (!firm) return {};
  const title = `${firm.name} — ${getSection("funded-accounts").title}`;
  const description = firm.about ?? `${firm.name} prop firm pricing and rules, from its own pricing page.`;
  const image = { url: `/api/og/firm/${firm.id}`, width: 1200, height: 630, alt: `${firm.name} on TolaTrade` };
  return {
    title,
    description,
    openGraph: { title, description, type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function FirmPage({ params }: PageProps<"/funded-accounts/[firm]">) {
  const firm = getPropFirm((await params).firm);
  if (!firm) notFound();
  const comparePlan = defaultPlanFor(firm);
  const visit = firmVisit(firm);

  return (
    <>
      <BackToFirmsLink />

      <TrackView kind="firm" id={firm.id} />
      <header className="detail-hero mt-5 overflow-hidden rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-4">
          <FirmBadge name={firm.name} logo={firm.logo} logoBg={firm.logoBg} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="eyebrow">Prop firm · {firm.markets.map((m) => MARKET_LABELS[m.market]).join(" & ")}</p>
            <h1 className="page-title mt-1 break-words">{firm.name}</h1>
            {firm.affiliateLink && (
              <div className="mt-2">
                <OurChoiceBadge />
              </div>
            )}
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <SaveButton kind="firm" id={firm.id} name={firm.name} variant="label" />
            <UsingButton kind="firm" id={firm.id} name={firm.name} />
          </div>
        </div>
        {firm.nameNote && <p className="meta mt-3 max-w-3xl">{firm.nameNote}</p>}
        {/* The main actions sit in the top card so phones don't have to
            scroll past the whole page to reach prices or the firm's site. */}
        <div className="mt-4 flex flex-wrap gap-2">
          <a href="#pricing-heading" className="btn btn-outline">
            See prices and rules
          </a>
          {visit && (
            <VisitSiteLink href={visit.href} sponsored={visit.sponsored} firmName={firm.name} />
          )}
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
          {(
            [
              ["Markets", firm.markets.map((m) => MARKET_LABELS[m.market]).join(" & ")],
              ["Currency", firm.currency],
              // Non-breaking hyphens keep names like "Match-Trader" on one line.
              firm.platforms?.length ? ["Platforms", firm.platforms.join(", ").replaceAll("-", "\u2011")] : null,
              firm.lastVerified
                ? ["Data checked", <CheckedDate key="checked" iso={firm.lastVerified} label={formatDate(firm.lastVerified)} />]
                : null,
            ] as Array<[string, ReactNode] | null>
          )
            .filter((row): row is [string, ReactNode] => row != null)
            .map(([label, value]) => (
            <div key={label} className="min-w-0 bg-surface px-4 py-3">
              <dt className="eyebrow">{label}</dt>
              <dd className="mt-1 break-words font-mono text-sm font-semibold text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* Prices come straight after the top card: that is what people came for. */}
      <section aria-labelledby="pricing-heading" className="mt-8 scroll-mt-24">
        <h2 id="pricing-heading" className="section-title scroll-mt-24">
          Pricing and rules
        </h2>
        <div className="mt-4">
          <PropFirmNotes currencies={[firm.currency]} />
        </div>
        <div className="mt-6">
          <FirmPricingFromFilters firm={firm} />
        </div>
      </section>

      {/* What the firm is (left) and what you can do with it (right). */}
      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
        <div className="min-w-0 [&>*:first-child]:mt-0 [&>*]:max-w-none">
          {(firm.about || firm.aboutNote) && (
            <section aria-labelledby="about-heading" className="kit-panel p-5 sm:p-6">
              <h2 id="about-heading" className="section-title">
                About
              </h2>
              {firm.about && <p className="mt-2 leading-relaxed text-muted">{firm.about}</p>}
              {firm.aboutNote && <p className="mt-3 text-xs italic text-subtle">{firm.aboutNote}</p>}
            </section>
          )}

          {firm.reviews && <PropFirmReviews reviews={firm.reviews} />}
        </div>

        <aside aria-label={`Tools for ${firm.name}`} className="min-w-0 lg:sticky lg:top-24 [&>section]:mt-4 [&>section]:max-w-none">
          <nav aria-label="Next steps" className="kit-panel p-2">
            <p className="readout px-3 pb-1 pt-3">Next steps</p>
            <a href="#pricing-heading" className="firm-step">
              <span className="icon-chip">
                <TagIcon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-foreground">Pricing and rules</span>
                <span className="block text-xs text-muted">Every plan and account size</span>
              </span>
            </a>
            {comparePlan && (
              <Link href={`/funded-accounts/compare${plansToQuery([comparePlan])}`} className="firm-step">
                <span className="icon-chip">
                  <GridIcon className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-foreground">Compare with another firm</span>
                  <span className="block text-xs text-muted">Up to 3 plans side by side</span>
                </span>
              </Link>
            )}
            <Link href="/funded-accounts/cost-calculator" className="firm-step">
              <span className="icon-chip">
                <CalculatorIcon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-foreground">Cost calculator</span>
                <span className="block text-xs text-muted">Add up resets and other fees</span>
              </span>
            </Link>
          </nav>
          <AlertOptIn firmId={firm.id} firmName={firm.name} />
        </aside>
      </div>

    </>
  );
}
