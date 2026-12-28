import type { Deal } from "@/lib/deals";

/** Marks a listing we earn commission from. With a discount in the firm's
 *  data it reads "Partner deal: 40% off with CODE", otherwise "Partner".
 *  The codes are the firm's own public ones, so never call them ours. */
export default function PartnerTag({ deal = null }: { deal?: Deal | null }) {
  if (!deal) return <span className="pill">Partner</span>;
  return (
    <span className="badge badge-promo whitespace-normal">
      Partner deal: {deal.minDiscountPct === deal.maxDiscountPct ? "" : "up to "}
      {deal.maxDiscountPct}% off
      {deal.marketOnly ? ` ${deal.market}` : ""}
      {deal.code ? ` with ${deal.code}` : ""}
    </span>
  );
}
