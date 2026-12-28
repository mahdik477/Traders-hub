import type { Metadata } from "next";
import PropFirmCompare from "@/components/PropFirmCompare";
import PropFirmNotes from "@/components/PropFirmNotes";
import { propFirms } from "@/lib/propfirms";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Compare prop firm plans side by side",
  description:
    "Put up to three prop firm plans side by side: price, profit target, loss limits, drawdown type, profit split and rules.",
};

export default function ComparePropFirmsPage() {
  const currencies = [...new Set(propFirms.map((f) => f.currency))];
  return (
    <>
      <PageIntro
        back={{ href: "/funded-accounts", label: "All firms" }}
        title={<>Compare prop firms</>}
        lede={<>Compare up to three plans side by side: price, targets, loss limits and rules.</>}
      />
      <div className="mt-6">
        <PropFirmNotes currencies={currencies} />
      </div>
      <PropFirmCompare firms={propFirms} />
    </>
  );
}
