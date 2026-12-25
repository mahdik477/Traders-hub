"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  STRATEGY_CATEGORY_LABELS,
  STRATEGY_DIFFICULTY_LABELS,
  STRATEGY_MARKET_LABELS,
  STRATEGY_TIER_LABELS,
  type StrategyCategory,
  type StrategyView,
} from "@/lib/strategy-types";
import FilterPanel from "@/components/FilterPanel";
import {
  EMPTY_FILTERS,
  filtersFromQuery,
  filtersToQuery,
  matchesFilters,
  type Filters,
} from "@/lib/strategy-filters";
import { SearchIcon } from "@/components/icons";
import SaveButton from "@/components/SaveButton";
import Picker from "@/components/Picker";
import { DoneTick } from "@/components/ProgressBits";

// Strategy categories in a fixed, deliberate order (not alphabetical) for
// the quick-pick pill row — trend-following and mean-reversion first since
// they're the two a beginner hears about most.
const CATEGORY_ORDER: StrategyCategory[] = [
  "trend_following",
  "mean_reversion",
  "breakout",
  "price_action",
  "momentum",
  "volume_order_flow",
  "market_structure",
  "quantitative",
];

// Same filter-bar pattern as CourseDirectory/PropFirmDirectory: state saved
// in the address so a trip into a strategy page and back keeps the filters.
// Only 5 of the research doc's ~11 facets became real filter controls (tier — its control is hidden for now, a ?tier= link still works —
// market, difficulty, style, controversy) — execution type, data requirement,
// platform testability and independent-evidence rating still exist in the
// data but aren't surfaced in the UI, to keep the bar usable on a phone and
// because a rating badge reads as a performance score, which this site
// doesn't do (see CLAUDE.md).
export default function StrategyDirectory({ strategies }: { strategies: StrategyView[] }) {
  return (
    <Suspense fallback={<Directory strategies={strategies} initialFilters={EMPTY_FILTERS} />}>
      <DirectoryFromAddress strategies={strategies} />
    </Suspense>
  );
}

function DirectoryFromAddress({ strategies }: { strategies: StrategyView[] }) {
  const searchParams = useSearchParams();
  return <Directory strategies={strategies} initialFilters={filtersFromQuery(searchParams)} />;
}

function Directory({
  strategies,
  initialFilters,
}: {
  strategies: StrategyView[];
  initialFilters: Filters;
}) {
  const [filters, setFilters] = useState<Filters>(initialFilters);

  const matching = strategies.filter((s) => matchesFilters(s, filters));

  function updateFilters(changes: Partial<Filters>) {
    const next = { ...filters, ...changes };
    setFilters(next);
    window.history.replaceState(null, "", window.location.pathname + filtersToQuery(next));
  }

  const chips = activeFilterChips(filters);
  const marketOptions = [...new Set(strategies.flatMap((s) => s.markets))].sort((a, b) =>
    STRATEGY_MARKET_LABELS[a].localeCompare(STRATEGY_MARKET_LABELS[b]),
  );
  const categoriesPresent = new Set(strategies.map((s) => s.category));

  return (
    <div>
      {/* One-click browse by style. */}
      <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap">
        {CATEGORY_ORDER.filter((c) => categoriesPresent.has(c)).map((c) => {
          const active = filters.category === c;
          return (
            <li key={c} className="shrink-0">
              <button
                type="button"
                onClick={() => updateFilters({ category: active ? "" : c })}
                aria-pressed={active}
                className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "border-accent bg-accent/12 text-foreground"
                    : "border-border-strong bg-surface text-muted hover:border-subtle hover:text-foreground"
                }`}
              >
                {STRATEGY_CATEGORY_LABELS[c]}
              </button>
            </li>
          );
        })}
      </ul>

      <label className="kit-panel mt-3 flex min-h-12 items-center gap-2.5 px-3.5">
        <SearchIcon className="size-4.5 shrink-0 text-subtle" />
        <span className="sr-only">Search strategies by name</span>
        <input
          type="search"
          value={filters.search}
          onChange={(e) => updateFilters({ search: e.target.value })}
          placeholder="Search strategies by name"
          className="min-w-0 flex-1 bg-transparent py-3 text-base text-foreground outline-none placeholder:text-subtle"
        />
      </label>

      <FilterPanel activeCount={chips.filter((chip) => chip.key !== "search").length}>
      <form
        aria-label="Filter strategies"
        className="kit-panel grid grid-cols-1 gap-3 p-3 sm:grid-cols-3 sm:p-4"
        onSubmit={(e) => e.preventDefault()}
      >
        {/* No "Tier" filter while every strategy is open to everyone. */}
        <Select
          label="Market"
          value={filters.market}
          onChange={(v) => updateFilters({ market: v })}
          options={marketOptions.map((m) => [m, STRATEGY_MARKET_LABELS[m]])}
        />
        <Select
          label="Difficulty"
          value={filters.difficulty}
          onChange={(v) => updateFilters({ difficulty: v })}
          options={(["beginner", "intermediate", "advanced"] as const).map((d) => [d, STRATEGY_DIFFICULTY_LABELS[d]])}
        />
        <Select
          label="Debated methods"
          anyLabel="Show all"
          value={filters.controversial}
          onChange={(v) => updateFilters({ controversial: v })}
          options={[["hide", "Hide methods many traders doubt"]]}
        />
      </form>
      </FilterPanel>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <p aria-live="polite" className="meta mr-1">
          <span className="font-semibold text-foreground">{matching.length}</span> of {strategies.length} match
        </p>
        {chips.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => updateFilters({ [key]: "" })}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-2 py-1 pl-3 pr-2 text-xs font-medium text-foreground transition-colors hover:border-subtle"
          >
            {label}
            <span aria-hidden="true" className="text-muted">
              ✕
            </span>
            <span className="sr-only">(remove filter)</span>
          </button>
        ))}
        {chips.length > 1 && (
          <button
            type="button"
            onClick={() => updateFilters(EMPTY_FILTERS)}
            className="inline-flex min-h-11 items-center text-xs text-muted underline hover:text-foreground"
          >
            Clear all
          </button>
        )}
      </div>

      {matching.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-border-strong p-10 text-center">
          <p className="text-muted">No strategies match these filters.</p>
          <button type="button" onClick={() => updateFilters(EMPTY_FILTERS)} className="btn btn-outline mt-4">
            Clear filters and show everything
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {CATEGORY_ORDER.map((c) => ({ c, items: matching.filter((s) => s.category === c) }))
            .filter((group) => group.items.length > 0)
            .map(({ c, items }) => (
              <section key={c} aria-labelledby={`cat-${c}`} className="lg:grid lg:grid-cols-[14rem_1fr] lg:gap-8">
                <h2 id={`cat-${c}`} className="text-lg font-semibold text-foreground lg:pt-3.5">
                  {STRATEGY_CATEGORY_LABELS[c]}
                  <span className="ml-2 text-sm font-normal tabular-nums text-subtle">{items.length}</span>
                </h2>
                <ul className="mt-2 divide-y divide-border border-y border-border lg:mt-0">
                  {items.map((s) => (
                    <StrategyRow key={s.slug} strategy={s} listingQuery={filtersToQuery(filters)} />
                  ))}
                </ul>
              </section>
            ))}
        </div>
      )}
    </div>
  );
}

// One line per strategy, like an index page: name, what it is, difficulty. A
// rating would read as a performance score, which this site never shows.
function StrategyRow({ strategy: s, listingQuery }: { strategy: StrategyView; listingQuery: string }) {
  const href = listingQuery ? `/strategies/${s.slug}${listingQuery}` : `/strategies/${s.slug}`;
  return (
    <li className="group relative flex items-start gap-3 py-3">
      <div className="min-w-0 flex-1 sm:grid sm:grid-cols-[1fr_7rem] sm:gap-4">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-x-2 font-semibold leading-snug">
            <Link href={href} className="card-stretch group-hover:text-accent">
              {s.name}
            </Link>
            <DoneTick kind="quiz" id={s.slug} />
          </h3>
          <p className="mt-0.5 text-sm leading-relaxed text-muted">{s.publicTeaser}</p>
        </div>
        <p className="mt-1 text-sm text-subtle sm:mt-0.5">
          {STRATEGY_DIFFICULTY_LABELS[s.difficulty]}
          {s.controversyFlag && <span className="text-warning sm:block">{" "}Debated</span>}
        </p>
      </div>
      <div className="relative z-10 -mt-1 shrink-0">
        <SaveButton kind="strategy" id={s.slug} name={s.name} />
      </div>
    </li>
  );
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
      label={label}
      value={value}
      onChange={onChange}
      options={[{ value: "", label: anyLabel }, ...options.map(([v, text]) => ({ value: v, label: text }))]}
    />
  );
}

function activeFilterChips(f: Filters): { key: keyof Filters; label: string }[] {
  const chips: { key: keyof Filters; label: string }[] = [];
  if (f.search) chips.push({ key: "search", label: `“${f.search}”` });
  if (f.tier) chips.push({ key: "tier", label: STRATEGY_TIER_LABELS[f.tier as keyof typeof STRATEGY_TIER_LABELS] });
  if (f.market) chips.push({ key: "market", label: STRATEGY_MARKET_LABELS[f.market as keyof typeof STRATEGY_MARKET_LABELS] });
  if (f.difficulty)
    chips.push({ key: "difficulty", label: STRATEGY_DIFFICULTY_LABELS[f.difficulty as keyof typeof STRATEGY_DIFFICULTY_LABELS] });
  if (f.category)
    chips.push({ key: "category", label: STRATEGY_CATEGORY_LABELS[f.category as keyof typeof STRATEGY_CATEGORY_LABELS] });
  if (f.controversial) chips.push({ key: "controversial", label: "Hiding debated methods" });
  return chips;
}
