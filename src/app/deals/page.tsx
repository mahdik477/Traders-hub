import type { Metadata } from "next";
import Link from "next/link";
import DealsList from "@/components/DealsList";
import PropFirmToolbar from "@/components/PropFirmToolbar";
import { collectDeals } from "@/lib/deals";
import { propFirms } from "@/lib/propfirms";
import { formatDate } from "@/components/PropFirmReviews";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Prop firm promo codes and discounts",
  description:
    "Current prop firm promo codes and discounts seen on each firm's own website, with the discount, an example price and the date it was last updated.",
};

export default function DealsPage() {
  const deals = collectDeals(propFirms);
  const newest = deals.map((d) => d.lastUpdated).filter((d): d is string => !!d).sort().at(-1);

  return (
    <>
      <PageIntro title={<>Deals &amp; promo codes</>} lede={<>Current discounts and promo codes from prop firms, with the date each one was last updated. Codes can expire without notice.</>} />
      <div className="mt-6">
        <PropFirmToolbar current="/deals" />
      </div>

      <DealsList deals={deals} />

      <section className="mt-12 max-w-2xl rounded-xl border border-border bg-surface p-5">
        <h2 className="section-title">How this page works</h2>
        <ul className="meta mt-3 list-disc space-y-1.5 pl-5 marker:text-subtle">
          <li>
            The percentage compares the full price with the discounted price. Where we could not read a discounted
            price, we worked it out from the discount the firm advertises.
          </li>
          <li>Deals are listed with codes first and then alphabetically, never by how big the discount is.</li>
          <li>
            Some links are affiliate links; we may earn a commission if you buy through them. It never changes the
            price you pay.
          </li>
          <li>
            A discount is not a reason to buy. Check the{" "}
            <Link href="/funded-accounts" className="text-accent underline">
              firm&apos;s rules
            </Link>{" "}
            and{" "}
            <Link href="/funded-accounts/cost-calculator" className="text-accent underline">
              total cost
            </Link>{" "}
            first. We don&apos;t verify trading results or payouts.
          </li>
          {newest && <li>Last updated: {formatDate(newest)}. Each deal shows its own date.</li>}
        </ul>
      </section>
    </>
  );
}
