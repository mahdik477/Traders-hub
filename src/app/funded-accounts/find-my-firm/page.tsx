import type { Metadata } from "next";
import Link from "next/link";
import FirmMatcher from "@/components/FirmMatcher";
import PropFirmToolbar from "@/components/PropFirmToolbar";
import { propFirms } from "@/lib/propfirms";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Find my firm",
  description:
    "Answer five quick questions — market, account size, budget, drawdown type and country — and see which listed prop firms have a plan that fits, with the reasons.",
};

export default function FindMyFirmPage() {
  return (
    <>
      <PageIntro
        eyebrow="Prop firm tools"
        back={{ href: "/funded-accounts", label: "All firms" }}
        title={<>Find my firm</>}
        lede={<>Five quick questions. We filter the {propFirms.length} listed firms down to the ones whose published
        plans fit your answers and show you exactly why each one is there. We don&apos;t verify trading results.</>}
      />
      <div className="mt-6">
        <PropFirmToolbar current="/funded-accounts/find-my-firm" />
      </div>
      <FirmMatcher firms={propFirms} />
      <p className="meta mt-10 max-w-2xl">
        Prices, promotions, rules and country lists change often. Always check the firm&apos;s own website before
        buying. Firms we have affiliate links with are listed first in each group, and we may earn a commission if you
        sign up, at no extra cost to you. The order is not a score of trading results or payouts. See the{" "}
        <Link href="/disclaimer" className="underline hover:text-foreground">
          full disclaimer
        </Link>
        .
      </p>
    </>
  );
}
