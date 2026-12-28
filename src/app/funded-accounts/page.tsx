import type { Metadata } from "next";
import FindMyFirmCard from "@/components/FindMyFirmCard";
import PropFirmDirectory from "@/components/PropFirmDirectory";
import PropFirmNotes from "@/components/PropFirmNotes";
import PropFirmToolbar from "@/components/PropFirmToolbar";
import { propFirms } from "@/lib/propfirms";
import { getSection } from "@/lib/sections";
import SectionTop from "@/components/blocks/SectionTop";
import DealsStrip from "@/components/DealsStrip";
import { collectDeals } from "@/lib/deals";

const section = getSection("funded-accounts");

export const metadata: Metadata = {
  title: "Prop firms compared: fees, rules and drawdown",
  description: section.summary,
};

export default function FundedAccountsPage() {
  const deals = collectDeals(propFirms);
  const currencies = [...new Set(propFirms.map((f) => f.currency))];

  return (
    <>
      <SectionTop title={section.title} fact="Paid tests and funded accounts" short />

      <div className="mt-2">
        <FindMyFirmCard />
      </div>

      <div className="mt-1">
        <PropFirmToolbar slim />
      </div>

      <div className="mt-1">
        <PropFirmDirectory firms={propFirms} />
      </div>

      {/* Under the list, so the firms are in view when the page opens. */}
      <DealsStrip deals={deals} builtAt={new Date().toISOString()} limit={4} id="firms-deals" className="mt-8" variant="line" />

      <div className="mt-4">
        <PropFirmNotes currencies={currencies} filterNote />
      </div>
    </>
  );
}
