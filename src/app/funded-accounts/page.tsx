import type { Metadata } from "next";
import Link from "next/link";
import PropFirmDirectory from "@/components/PropFirmDirectory";
import PropFirmNotes from "@/components/PropFirmNotes";
import PropFirmToolbar from "@/components/PropFirmToolbar";
import { propFirms } from "@/lib/propfirms";
import { getSection } from "@/lib/sections";
import PageIntro from "@/components/PageIntro";
import DealsStrip from "@/components/DealsStrip";
import { collectDeals } from "@/lib/deals";
import { ChevronRightIcon } from "@/components/icons";

const section = getSection("funded-accounts");

export const metadata: Metadata = {
  title: section.title,
  description: section.summary,
};

export default function FundedAccountsPage() {
  const currencies = [...new Set(propFirms.map((f) => f.currency))];

  return (
    <>
      <PageIntro eyebrow="Prop firms" title={<>{section.title}</>} lede={<>Compare firms that fund traders: what they charge, their rules and how profits are shared.</>} />

      {/* Main action on the page: opens the existing 5-question quiz. The
          smaller "Find my firm" card in the toolbar below stays as a second way in. */}
      <section
        aria-labelledby="quiz-cta-heading"
        data-tour="quiz-cta"
        className="mt-6 flex flex-col gap-4 rounded-2xl border border-accent/40 bg-accent/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6"
      >
        <div className="min-w-0">
          <h2 id="quiz-cta-heading" className="section-title text-xl sm:text-2xl">
            Not sure where to start?
          </h2>
          <p className="mt-1 text-sm text-muted sm:text-base">
            Answer a few questions and we&apos;ll match you with funded accounts that fit your budget and trading style.
          </p>
        </div>
        <Link
          href="/funded-accounts/find-my-firm"
          className="btn btn-primary min-h-14 w-full shrink-0 px-6 text-base sm:w-auto sm:text-lg"
        >
          Take the 1-minute quiz
          <ChevronRightIcon className="size-5" />
        </Link>
      </section>

      <DealsStrip deals={collectDeals(propFirms)} builtAt={new Date().toISOString()} limit={4} id="firms-deals" className="mt-6" />

      <div className="mt-6">
        <PropFirmToolbar />
      </div>

      <div className="mt-6">
        <PropFirmNotes currencies={currencies} filterNote />
      </div>

      <div className="mt-6">
        <PropFirmDirectory firms={propFirms} />
      </div>
    </>
  );
}
