import type { Metadata } from "next";
import ChallengeCostCalculator from "@/components/ChallengeCostCalculator";
import PropFirmToolbar from "@/components/PropFirmToolbar";
import { propFirms } from "@/lib/propfirms";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Prop firm challenge cost calculator",
  description:
    "Add up the real cost of a prop firm challenge: the fee, extra attempts or months, resets, activation fee and monthly extras. Costs only — no profit or payout estimates.",
};

export default function CostCalculatorPage() {
  return (
    <>
      <PageIntro
        back={{ href: "/funded-accounts", label: "All firms" }}
        title={<>Challenge cost calculator</>}
        lede={<>Add up what a challenge really costs, including resets and extra fees.</>}
      />
      <div className="mt-6">
        <PropFirmToolbar current="/funded-accounts/cost-calculator" />
      </div>
      <ChallengeCostCalculator firms={propFirms} />
    </>
  );
}
