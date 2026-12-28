"use client";

// Parts of a firm's page that depend on the filters the visitor chose on
// /funded-accounts (carried over in the web address, e.g. ?market=futures).
// Each firm page is built ahead of time without an address, so until the
// browser reads it we show the unfiltered version.

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import PropFirmPricing from "@/components/PropFirmPricing";
import RulesInMoney from "@/components/RulesInMoney";
import { useLiveFirms } from "@/components/useLiveFirms";
import {
  EMPTY_FILTERS,
  allAccounts,
  filtersFromQuery,
  filtersToQuery,
  firstMatch,
  selectionFor,
  type Filters,
} from "@/lib/propfirm-filters";
import type { FirmView } from "@/lib/propfirm-types";

/** The toggle table, starting on the market / challenge / tier that match the filters. */
export function FirmPricingFromFilters({ firm: builtFirm }: { firm: FirmView }) {
  const [firm] = useLiveFirms(useMemo(() => [builtFirm], [builtFirm]));
  return (
    <Suspense fallback={<FirmPricing firm={firm} filters={EMPTY_FILTERS} />}>
      <FirmPricingFromAddress firm={firm} />
    </Suspense>
  );
}

function FirmPricingFromAddress({ firm }: { firm: FirmView }) {
  const filters = filtersFromQuery(useSearchParams());
  return <FirmPricing firm={firm} filters={filters} />;
}

function FirmPricing({ firm, filters }: { firm: FirmView; filters: Filters }) {
  const priced = allAccounts(firm).length > 0;
  const [selection, setSelection] = useState(() => {
    if (allAccounts(firm).length === 0) return {};
    const match = firstMatch(firm, filters);
    return match ? selectionFor(match) : {};
  });
  if (!priced) {
    return (
      <p className="text-muted">
        Pricing and rules are not confirmed on this listing yet. Check the firm&apos;s own site before you buy.
      </p>
    );
  }
  return (
    <>
      <PropFirmPricing firm={firm} selection={selection} onSelect={setSelection} />
      <RulesInMoney firm={firm} selection={selection} />
    </>
  );
}

/** "Back to all firms", keeping the visitor's filters. */
export function BackToFirmsLink() {
  return (
    <Suspense fallback={<BackLink query="" />}>
      <BackLinkFromAddress />
    </Suspense>
  );
}

function BackLinkFromAddress() {
  return <BackLink query={filtersToQuery(filtersFromQuery(useSearchParams()))} />;
}

function BackLink({ query }: { query: string }) {
  return (
    <Link href={`/funded-accounts${query}`} className="back-link">
      ← Back to all firms
    </Link>
  );
}
