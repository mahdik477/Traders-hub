import type { Metadata } from "next";
import PropFirmDirectory from "@/components/PropFirmDirectory";
import PropFirmNotes from "@/components/PropFirmNotes";
import PropFirmToolbar from "@/components/PropFirmToolbar";
import { propFirms } from "@/lib/propfirms";
import { getSection } from "@/lib/sections";
import PageIntro from "@/components/PageIntro";

const section = getSection("funded-accounts");

export const metadata: Metadata = {
  title: section.title,
  description: section.summary,
};

export default function FundedAccountsPage() {
  const currencies = [...new Set(propFirms.map((f) => f.currency))];

  return (
    <>
      <PageIntro title={<>{section.title}</>} lede={<>Compare firms that fund traders: what they charge, their rules and how profits are shared.</>} />

      <div className="mt-3">
        <PropFirmToolbar />
      </div>

      <p className="meta mt-3 max-w-2xl">
        Recommended firms are our partners. They are listed first, and we may earn a commission if you sign up.
      </p>

      <div className="mt-6">
        <PropFirmDirectory firms={propFirms} />
      </div>

      <div className="mt-8">
        <PropFirmNotes currencies={currencies} filterNote />
      </div>
    </>
  );
}
