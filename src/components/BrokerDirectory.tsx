"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import BrokerCard from "@/components/BrokerListCard";
import Picker from "@/components/Picker";
import FilterPanel from "@/components/FilterPanel";
import {
  BROKER_MARKET_LABELS,
  shownDeposit,
  type BrokerView,
} from "@/lib/broker-types";
import { PLATFORM_FILTERS } from "@/lib/broker-suits";
import { countryName, countryOptions } from "@/lib/countries";
import {
  EMPTY_FILTERS,
  compareFromQuery,
  currentListingQuery,
  filtersFromQuery,
  filtersToQuery,
  leverageLabel,
  matchesFilters,
  pinForCountry,
  sortBrokers,
  sortFromQuery,
  type Filters,
  type SortKey,
} from "@/lib/broker-filters";

const RATING_OPTIONS = ["3", "3.5", "4", "4.5"];
const MAX_COMPARE = 3;
const PAGE_SIZE = 18;

export default function BrokerDirectory({ brokers }: { brokers: BrokerView[] }) {
  return (
    <Suspense fallback={<Directory brokers={brokers} initialQuery="" />}>
      <DirectoryFromAddress brokers={brokers} />
    </Suspense>
  );
}

function DirectoryFromAddress({ brokers }: { brokers: BrokerView[] }) {
  const searchParams = useSearchParams();
  return <Directory brokers={brokers} initialQuery={searchParams.toString()} />;
}

function Directory({ brokers, initialQuery }: { brokers: BrokerView[]; initialQuery: string }) {
  const params = new URLSearchParams(initialQuery);
  const [filters, setFilters] = useState<Filters>(filtersFromQuery(params));
  const [sort, setSort] = useState<SortKey>(sortFromQuery(params.get("sort")));
  const knownIds = new Set(brokers.map((b) => b.id));
  const [compare, setCompare] = useState<string[]>(
    compareFromQuery(params.get("compare")).filter((id) => knownIds.has(id)),
  );
  const [compareNote, setCompareNote] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [countryList, setCountryList] = useState<{ code: string; name: string }[]>([]);
  useEffect(() => {
    // Names come from the browser's Intl tables, same as the firm country switch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCountryList(countryOptions());
  }, []);

  const marketOptions = [...new Set(brokers.flatMap((b) => b.markets))].sort((a, b) =>
    BROKER_MARKET_LABELS[a].localeCompare(BROKER_MARKET_LABELS[b]),
  );
  const regulatorOptions = [...new Set(brokers.flatMap((b) => b.regulators.map((r) => r.regulator)))].sort();

  const matching = pinForCountry(
    sortBrokers(
      brokers.filter((b) => matchesFilters(b, filters)),
      sort,
    ),
    filters.country,
  );
  const compared = compare
    .map((id) => brokers.find((b) => b.id === id))
    .filter((b): b is BrokerView => Boolean(b));

  function writeAddress(nextFilters: Filters, nextSort: SortKey, nextCompare: string[]) {
    const query = new URLSearchParams(filtersToQuery(nextFilters).replace(/^\?/, ""));
    if (nextSort !== "name") query.set("sort", nextSort);
    if (nextCompare.length) query.set("compare", nextCompare.join(","));
    const qs = query.toString();
    window.history.replaceState(null, "", window.location.pathname + (qs ? `?${qs}` : ""));
  }

  function updateFilters(changes: Partial<Filters>) {
    const next = { ...filters, ...changes };
    setFilters(next);
    setVisibleCount(PAGE_SIZE);
    writeAddress(next, sort, compare);
  }

  function updateSort(nextSort: SortKey) {
    setSort(nextSort);
    setVisibleCount(PAGE_SIZE);
    writeAddress(filters, nextSort, compare);
  }

  function toggleCompare(id: string) {
    if (compare.includes(id)) {
      const next = compare.filter((item) => item !== id);
      setCompare(next);
      setCompareNote("");
      writeAddress(filters, sort, next);
      return;
    }
    if (compare.length >= MAX_COMPARE) {
      setCompareNote("You can compare up to 3 brokers. Remove one to add another.");
      return;
    }
    const next = [...compare, id];
    setCompare(next);
    setCompareNote("");
    writeAddress(filters, sort, next);
  }

  function clearCompare() {
    setCompare([]);
    setCompareNote("");
    writeAddress(filters, sort, []);
  }

  const chips = activeFilterChips(filters);
  const listingQuery = currentListingQuery(filters, sort, compare);
  const shown = matching.slice(0, visibleCount);
  // Starts open when a rarer filter is already in use (e.g. from a shared link); after that the visitor decides.
  const [moreOpen, setMoreOpen] = useState(() =>
    Boolean(filters.regulator || filters.minRating || filters.tier || filters.platform || filters.islamic || filters.aed),
  );

  return (
    <div>
      <FilterPanel activeCount={chips.length}>
      <form
        aria-label="Filter brokers"
        className="grid grid-cols-1 gap-3 border-b border-border pb-5 sm:grid-cols-2 lg:grid-cols-4"
        onSubmit={(e) => e.preventDefault()}
      >
        <Select
          label="Market"
          value={filters.market}
          onChange={(v) => updateFilters({ market: v })}
          options={marketOptions.map((m) => [m, BROKER_MARKET_LABELS[m]])}
        />
        <Picker
          label="Country"
          placeholder="Any country"
          searchable
          searchPlaceholder="Search countries"
          sheetTitle="Country"
          value={filters.country}
          onChange={(v) => updateFilters({ country: v })}
          options={[
            { value: "", label: "Any country" },
            ...countryList.map((country) => ({
              value: country.code,
              label: country.name,
              keywords: country.code,
            })),
          ]}
        />

        <label className="flex flex-col gap-1">
          <span className="eyebrow">Deposit up to</span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            placeholder="Any"
            value={filters.maxDeposit}
            onChange={(e) => updateFilters({ maxDeposit: e.target.value })}
            className="field"
          />
        </label>
        <Select
          label="Sort"
          anyLabel="Name"
          value={sort === "name" ? "" : sort}
          onChange={(v) => updateSort(sortFromQuery(v || "name"))}
          options={[
            ["deposit", "Lowest min. deposit"],
            ["rating", "Trustpilot score"],
          ]}
        />
        {/* The rarer filters stay folded away so beginners see four choices, not ten. */}
        <details
          className="group col-span-full"
          open={moreOpen}
          onToggle={(e) => setMoreOpen(e.currentTarget.open)}
        >
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground [&::-webkit-details-marker]:hidden">
            More filters
            <span aria-hidden="true" className="transition-transform group-open:rotate-180">▾</span>
          </summary>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Select
              label="Regulator"
              anyLabel="Any"
              value={filters.regulator}
              onChange={(v) => updateFilters({ regulator: v })}
              options={regulatorOptions.map((r) => [r, r])}
            />
            <Select
              label="Trustpilot"
              anyLabel="Any"
              value={filters.minRating}
              onChange={(v) => updateFilters({ minRating: v })}
              options={RATING_OPTIONS.map((r) => [r, `${r}+ stars`])}
            />
            <Select
              label="Regulator tier"
              anyLabel="Any"
              value={filters.tier}
              onChange={(v) => updateFilters({ tier: v })}
              options={[
                ["tier-1", "Tier-1"],
                ["offshore", "Offshore"],
              ]}
            />
            <Select
              label="Platform"
              anyLabel="Any"
              value={filters.platform}
              onChange={(v) => updateFilters({ platform: v })}
              options={PLATFORM_FILTERS.map((item) => [item.id, item.label])}
            />
            <Select
              label="Islamic account"
              anyLabel="Any"
              value={filters.islamic}
              onChange={(v) => updateFilters({ islamic: v })}
              options={[["yes", "Published as available"]]}
            />
            <Select
              label="AED"
              anyLabel="Any"
              value={filters.aed}
              onChange={(v) => updateFilters({ aed: v })}
              options={[["yes", "AED listed"]]}
            />
          </div>
        </details>
      </form>
      </FilterPanel>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <p aria-live="polite" className="meta mr-1">
          <span className="font-semibold text-foreground">{shown.length}</span> of {matching.length} shown
        </p>
        {chips.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => updateFilters({ [key]: "" })}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border-strong bg-surface py-1 pl-3 pr-2 text-xs font-medium text-foreground transition-colors duration-150 hover:border-subtle"
          >
            {label}
            <span aria-hidden="true" className="text-muted">
              ×
            </span>
            <span className="sr-only">(remove filter)</span>
          </button>
        ))}
        {chips.length > 1 && (
          <button
            type="button"
            onClick={() => updateFilters(EMPTY_FILTERS)}
            className="inline-flex min-h-11 items-center text-xs text-muted underline underline-offset-2 hover:text-foreground"
          >
            Clear filters
          </button>
        )}
      </div>
      {/* One short line up top; the full ordering note sits under the list. */}
      <p className="meta mt-2 max-w-2xl">
        Recommended = a broker we partner with and may earn a commission from; partners are listed first.{" "}
        <a href="#broker-order" className="underline underline-offset-2 hover:text-foreground">
          How this list is ordered
        </a>
      </p>
      <details className="group mt-1 max-w-2xl">
        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-xs text-muted underline underline-offset-2 hover:text-foreground [&::-webkit-details-marker]:hidden">
          <span aria-hidden="true">ⓘ</span> How the country filter works
        </summary>
        <p className="meta mt-1">
          Choosing a country keeps brokers whose sign-up form offers that country, or whose own pages name a
          local company that takes residents there. A country on a published refusal list is left out. Brokers
          with neither a sign-up list nor a local licence are hidden. That is not a yes or a no. Trustpilot
          figures are that site&apos;s review scores, not trading results.
        </p>
      </details>

      {compared.length > 0 && (
        <ComparePanel
          brokers={compared}
          onRemove={toggleCompare}
          onClear={clearCompare}
          note={compareNote}
        />
      )}
      {compared.length === 0 && compareNote && (
        <p role="status" className="meta mt-3">
          {compareNote}
        </p>
      )}

      {matching.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-border-strong px-6 py-12 text-center text-muted">
          No brokers match these filters.
        </p>
      ) : (
        <ul className="listing-grid mt-6">
          {shown.map((broker, index) => (
            <BrokerCard
              key={broker.id}
              broker={broker}
              index={index}
              selected={compare.includes(broker.id)}
              listingQuery={listingQuery}
              onToggleCompare={() => toggleCompare(broker.id)}
            />
          ))}
        </ul>
      )}
      {shown.length < matching.length && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            className="inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-surface px-4 text-sm font-semibold text-foreground transition-colors duration-150 hover:border-subtle"
          >
            Show more
          </button>
        </div>
      )}
      {/* How the list is ordered sits under the list, so the top of the page stays short. */}
      <p id="broker-order" className="meta mt-8 max-w-2xl scroll-mt-24 border-t border-border pt-4">
        Order: brokers we partner with (marked Recommended; we may earn a commission from them) always stay at the
        top, under every sort. The rest follow a fixed default order, or the Sort you pick. Neither is a score.
      </p>
    </div>
  );
}

function ComparePanel({
  brokers,
  onRemove,
  onClear,
  note,
}: {
  brokers: BrokerView[];
  onRemove: (id: string) => void;
  onClear: () => void;
  note: string;
}) {
  return (
    <section aria-labelledby="compare-heading" className="mt-6 overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div>
          <h2 id="compare-heading" className="text-sm font-semibold tracking-tight">
            Compare {brokers.length} {brokers.length === 1 ? "broker" : "brokers"}
          </h2>
          <p className="meta mt-0.5">Side by side from each listing. This is not a ranking.</p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="text-xs font-medium text-muted underline underline-offset-2 hover:text-foreground"
        >
          Clear comparison
        </button>
      </div>
      {note && (
        <p role="status" className="meta border-b border-border px-4 py-2 sm:px-5">
          {note}
        </p>
      )}
      {brokers.length < 2 ? (
        <p className="px-4 py-4 text-sm text-muted sm:px-5">Select one more broker to see them side by side.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="eyebrow sticky left-0 bg-surface px-4 py-3 font-semibold sm:px-5">
                  <span className="sr-only">Field</span>
                </th>
                {brokers.map((broker) => (
                  <th key={broker.id} scope="col" className="min-w-40 px-4 py-3 font-semibold text-foreground">
                    <Link href={`/brokers/${broker.id}`} className="hover:underline">
                      {broker.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => onRemove(broker.id)}
                      className="mt-1 block text-xs font-medium text-muted hover:text-foreground"
                    >
                      Remove
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <CompareRow label="Min. deposit" values={brokers.map((b) => (b.minDeposit == null && !b.depositLabel ? "Not published" : shownDeposit(b)))} />
              <CompareRow
                label="EUR/USD round trip"
                values={brokers.map((b) =>
                  b.allInEurusd == null ? "Not published" : `$${b.allInEurusd.toLocaleString("en-US")} per standard lot`,
                )}
              />
              <CompareRow label="Leverage" values={brokers.map((b) => leverageLabel(b))} />
              <CompareRow
                label="Regulators"
                values={brokers.map((b) =>
                  b.regulators.length ? b.regulators.map((r) => r.regulator).join(", ") : "None listed",
                )}
              />
              <CompareRow
                label="Platforms"
                values={brokers.map((b) => (b.platforms.length ? b.platforms.join(", ") : "Not published"))}
              />
              <CompareRow
                label="Markets"
                values={brokers.map((b) => b.markets.map((m) => BROKER_MARKET_LABELS[m]).join(", "))}
              />
              <CompareRow
                label="Trustpilot"
                values={brokers.map((b) =>
                  b.trustpilot
                    ? `${b.trustpilot.rating.toFixed(1)} / 5${b.trustpilot.reviewCount != null ? ` (${b.trustpilot.reviewCount.toLocaleString("en-US")})` : ""}`
                    : "Not listed",
                )}
              />
              <CompareRow label="Published offer" values={brokers.map((b) => b.promotions ?? "None recorded")} />
              {brokers.some((b) => b.companyRegistration) && (
                <CompareRow
                  label="Company registration"
                  values={brokers.map((b) => b.companyRegistration ?? "None listed")}
                />
              )}
            </tbody>
          </table>
        </div>
      )}
      <p className="meta border-t border-border px-4 py-3 sm:px-5">
        Offers change often and depend on where you live. Check the broker&apos;s site before you rely on one.
        Trustpilot figures are review scores, not trading results.{" "}
        <Link href={`/brokers/compare?ids=${brokers.map((broker) => broker.id).join(",")}`} className="underline underline-offset-2 hover:text-foreground">
          Open this comparison
        </Link>
        .
      </p>
    </section>
  );
}

function CompareRow({ label, values }: { label: string; values: string[] }) {
  return (
    <tr>
      <th scope="row" className="sticky left-0 bg-surface px-4 py-3 text-left align-top text-xs font-semibold text-muted sm:px-5">
        {label}
      </th>
      {values.map((value, i) => (
        <td key={i} className="px-4 py-3 align-top text-foreground">
          {value}
        </td>
      ))}
    </tr>
  );
}

function activeFilterChips(f: Filters): { key: keyof Filters; label: string }[] {
  const chips: { key: keyof Filters; label: string }[] = [];
  if (f.market) {
    chips.push({
      key: "market",
      label: BROKER_MARKET_LABELS[f.market as keyof typeof BROKER_MARKET_LABELS] ?? f.market,
    });
  }
  if (f.regulator) chips.push({ key: "regulator", label: f.regulator });
  if (f.maxDeposit) chips.push({ key: "maxDeposit", label: `Deposit up to ${f.maxDeposit}` });
  if (f.minRating) chips.push({ key: "minRating", label: `${f.minRating}+ stars` });
  if (f.tier) chips.push({ key: "tier", label: f.tier === "tier-1" ? "Tier-1 regulated" : "Offshore regulator" });
  if (f.platform) chips.push({ key: "platform", label: f.platform });
  if (f.islamic) chips.push({ key: "islamic", label: "Islamic account" });
  if (f.aed) chips.push({ key: "aed", label: "AED" });
  if (f.country) chips.push({ key: "country", label: countryName(f.country) });
  return chips;
}

function Select({
  label,
  value,
  onChange,
  options,
  anyLabel = "All",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
  anyLabel?: string;
}) {
  return (
    <Picker
      className="min-w-0"
      label={label}
      value={value}
      onChange={onChange}
      options={[{ value: "", label: anyLabel }, ...options.map(([v, text]) => ({ value: v, label: text }))]}
    />
  );
}
