import type { Metadata } from "next";
import PropFirmDirectory from "@/components/PropFirmDirectory";
import PropFirmNotes from "@/components/PropFirmNotes";
import PropFirmToolbar from "@/components/PropFirmToolbar";
import { propFirms } from "@/lib/propfirms";
import { getSection } from "@/lib/sections";
import PageIntro from "@/components/PageIntro";
import DealsStrip from "@/components/DealsStrip";
import { collectDeals } from "@/lib/deals";

const section = getSection("funded-accounts");

export const metadata: Metadata = {
  title: section.title,
  description: section.summary,
};

export default function FundedAccountsPage() {
  const currencies = [...new Set(propFirms.map((f) => f.currency))];

  return (
    <>
      <PageIntro eyebrow="Funded accounts" title={<>{section.title}</>} lede={<>Compare firms that fund traders: what they charge, their rules and how profits are shared.</>} />

      <DealsStrip deals={collectDeals(propFirms)} builtAt={new Date().toISOString()} limit={4} id="firms-deals" className="mt-6" variant="line" />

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
