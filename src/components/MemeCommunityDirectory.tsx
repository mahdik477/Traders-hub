"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ExternalLink, Search } from "lucide-react";
import Picker from "@/components/Picker";
import FilterPanel from "@/components/FilterPanel";
import SaveButton from "@/components/SaveButton";
import MemeRedFlags from "@/components/MemeRedFlags";
import { memeCommunityDetailHref } from "@/lib/memecoin-community-links";
import {
  memeCommunityFiltersFromSearch,
  memeCommunityFiltersToSearch,
  memeCommunityMatchesFilters,
  type MemeCommunityFilterSelection,
  type MemeCommunitySort,
} from "@/lib/memecoin-community-filters";
import {
  formatCommunityDate,
  MEME_CHAIN_LABELS,
  MEME_CHAIN_ORDER,
  MEME_KIND_LABELS,
  MEME_KIND_ORDER,
  MEME_PLATFORM_LABELS,
  MEME_PLATFORM_ORDER,
  MEME_PRICE_LABELS,
  MEME_PRICE_ORDER,
  type MemeChain,
  type MemeCommunityView,
  type MemeKind,
  type MemePlatform,
  type MemePrice,
} from "@/lib/memecoin-community-types";

const PAGE_SIZE = 12;

const SORT_OPTIONS: { value: MemeCommunitySort; label: string }[] = [
  { value: "name", label: "Name" },
  { value: "members", label: "Member count" },
  { value: "active", label: "Recently active" },
];

export default function MemeCommunityDirectory({ communities }: { communities: MemeCommunityView[] }) {
  return (
    <Suspense fallback={<p className="mt-8 text-sm text-muted">Loading communities…</p>}>
      <Directory communities={communities} />
    </Suspense>
  );
}

function Directory({ communities }: { communities: MemeCommunityView[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const key = searchParams.toString();
  const [filters, setFilters] = useState<MemeCommunityFilterSelection>(() => memeCommunityFiltersFromSearch(key));
  const written = useRef(key);
  const searchTimer = useRef(0);

  useEffect(() => {
    if (key === written.current) return;
    written.current = key;
    setFilters(memeCommunityFiltersFromSearch(key));
  }, [key]);

  useEffect(() => {
    return () => window.clearTimeout(searchTimer.current);
  }, []);

  function commit(next: MemeCommunityFilterSelection) {
    window.clearTimeout(searchTimer.current);
    const qs = memeCommunityFiltersToSearch(next);
    written.current = qs;
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    setFilters(next);
  }

  function onSearch(value: string) {
    const next = { ...filters, query: value, page: 1 };
    setFilters(next);
    window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(() => {
      const qs = memeCommunityFiltersToSearch(next);
      written.current = qs;
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }, 180);
  }

  const languages = useMemo(() => {
    const set = new Set<string>();
    for (const community of communities) {
      if (community.language) set.add(community.language);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [communities]);

  const filtered = useMemo(() => {
    const list = communities.filter((community) => {
      if (!memeCommunityMatchesFilters(community, filters)) return false;
      return matchesQuery(community, filters.query);
    });
    list.sort((a, b) => compareCommunities(a, b, filters.sort));
    return list;
  }, [communities, filters]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const slice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const listingSearch = memeCommunityFiltersToSearch({ ...filters, page });

  function toggle<T extends string>(list: T[], value: T): T[] {
    return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
  }

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <label className="block min-w-0 flex-1">
          <span className="sr-only">Search communities</span>
          <span className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3">
            <Search className="size-4 shrink-0 text-subtle" aria-hidden="true" />
            <input
              value={filters.query}
              onChange={(event) => onSearch(event.target.value)}
              placeholder="Search by name or coin"
              className="w-full bg-transparent text-base text-foreground placeholder:text-subtle"
            />
          </span>
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Picker
            label="Sort"
            value={filters.sort}
            onChange={(value) => commit({ ...filters, sort: value as MemeCommunitySort, page: 1 })}
            options={SORT_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
            searchable={false}
            className="sm:w-52"
          />
          <button
            type="button"
            aria-pressed={filters.hideRedFlags}
            onClick={() => commit({ ...filters, hideRedFlags: !filters.hideRedFlags, page: 1 })}
            className={`inline-flex min-h-11 items-center justify-center rounded-lg border px-3 text-sm ${
              filters.hideRedFlags
                ? "border-accent bg-accent/15 text-foreground"
                : "border-border text-muted hover:text-foreground"
            }`}
          >
            Hide communities with red flags
          </button>
        </div>
      </div>

      <div className="mt-5">
      <FilterPanel
        activeCount={
          filters.platforms.length +
          filters.kinds.length +
          filters.chains.length +
          filters.prices.length +
          filters.languages.length +
          (filters.hideRedFlags ? 1 : 0)
        }
      >
      <div className="flex flex-col gap-4">
        <ChipRow
          label="Platform"
          options={MEME_PLATFORM_ORDER.map((id) => ({ id, label: MEME_PLATFORM_LABELS[id] }))}
          selected={filters.platforms}
          onToggle={(id) =>
            commit({ ...filters, platforms: toggle(filters.platforms, id as MemePlatform), page: 1 })
          }
        />
        <ChipRow
          label="Kind"
          options={MEME_KIND_ORDER.map((id) => ({ id, label: MEME_KIND_LABELS[id] }))}
          selected={filters.kinds}
          onToggle={(id) => commit({ ...filters, kinds: toggle(filters.kinds, id as MemeKind), page: 1 })}
        />
        <ChipRow
          label="Chain"
          options={MEME_CHAIN_ORDER.map((id) => ({ id, label: MEME_CHAIN_LABELS[id] }))}
          selected={filters.chains}
          onToggle={(id) => commit({ ...filters, chains: toggle(filters.chains, id as MemeChain), page: 1 })}
        />
        <ChipRow
          label="Price"
          options={MEME_PRICE_ORDER.map((id) => ({ id, label: MEME_PRICE_LABELS[id] }))}
          selected={filters.prices}
          onToggle={(id) => commit({ ...filters, prices: toggle(filters.prices, id as MemePrice), page: 1 })}
        />
        {languages.length > 1 ? (
          <ChipRow
            label="Language"
            options={languages.map((id) => ({ id, label: id }))}
            selected={filters.languages}
            onToggle={(id) => commit({ ...filters, languages: toggle(filters.languages, id), page: 1 })}
          />
        ) : null}
      </div>
      </FilterPanel>
      </div>

      <p className="meta mt-6" aria-live="polite">
        {filtered.length}{" "}
        {filtered.length === 1 ? "community" : "communities"}
        {filters.query.trim() || memeTick(filters) ? (filtered.length === 1 ? " matches" : " match") : ""}
      </p>

      {slice.length === 0 ? (
        <div className="mt-4 rounded-lg border border-border bg-surface p-5">
          <p className="text-sm leading-6 text-muted">No communities match these filters.</p>
          <button
            type="button"
            onClick={() => commit({ ...filters, platforms: [], kinds: [], chains: [], prices: [], languages: [], hideRedFlags: false, query: "", page: 1 })}
            className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-foreground underline decoration-border-strong underline-offset-4"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          {slice.map((community) => (
            <li key={community.slug}>
              <CommunityCard community={community} listingSearch={listingSearch} />
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 ? (
        <nav aria-label="Community pages" className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => commit({ ...filters, page: page - 1 })}
            className="inline-flex min-h-11 items-center rounded-lg border border-border px-3 text-sm text-foreground disabled:text-subtle"
          >
            Previous
          </button>
          <p className="text-sm text-muted">
            Page {page} of {pageCount}
          </p>
          <button
            type="button"
            disabled={page >= pageCount}
            onClick={() => commit({ ...filters, page: page + 1 })}
            className="inline-flex min-h-11 items-center rounded-lg border border-border px-3 text-sm text-foreground disabled:text-subtle"
          >
            Next
          </button>
        </nav>
      ) : null}
    </div>
  );
}

function memeTick(filters: MemeCommunityFilterSelection): boolean {
  return (
    filters.platforms.length +
      filters.kinds.length +
      filters.chains.length +
      filters.prices.length +
      filters.languages.length >
      0 || filters.hideRedFlags
  );
}

function ChipRow({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: { id: string; label: string }[];
  selected: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="text-xs font-medium text-muted">{label}</legend>
      <div className="nav-scroll mt-2 flex gap-2 overflow-x-auto pb-1">
        {options.map((option) => {
          const on = selected.includes(option.id);
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(option.id)}
              className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-sm ${
                on ? "border-accent bg-accent/15 text-foreground" : "border-border text-muted hover:text-foreground"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function CommunityCard({
  community,
  listingSearch,
}: {
  community: MemeCommunityView;
  listingSearch: string;
}) {
  const href = memeCommunityDetailHref(community.slug, listingSearch);
  const asOf = formatCommunityDate(community.memberCountAsOf);
  const active = formatCommunityDate(community.lastPublicPost);
  return (
    <article className="flex h-full flex-col rounded-lg border border-border bg-surface p-4">
      <div className="flex items-start gap-3">
        <Initials name={community.name} />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold leading-6 tracking-tight">
            <Link href={href} className="break-words text-foreground hover:text-accent">
              {community.name}
            </Link>
          </h2>
          <p className="mt-1 flex flex-wrap gap-1">
            <span className="inline-flex items-center rounded-md border border-border bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-muted">
              {MEME_PLATFORM_LABELS[community.platform]}
            </span>
            <span className="inline-flex items-center rounded-md border border-border bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-muted">
              {MEME_KIND_LABELS[community.kind]}
            </span>
            {community.chains.map((chain) => (
              <span
                key={chain}
                className="inline-flex items-center rounded-md border border-border bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-muted"
              >
                {MEME_CHAIN_LABELS[chain]}
              </span>
            ))}
          </p>
        </div>
      </div>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">{community.description}</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <div>
          <dt className="text-[11px] text-muted">People</dt>
          <dd className="font-medium tabular-nums text-foreground">
            {community.memberCount ?? "—"}
            {asOf ? <span className="mt-0.5 block text-[11px] font-normal text-muted">as of {asOf}</span> : null}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">Price</dt>
          <dd className="text-foreground">{community.priceLabel}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">Latest public post</dt>
          <dd className="text-foreground">{active ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">Language</dt>
          <dd className="text-foreground">{community.language ?? "—"}</dd>
        </div>
      </dl>
      {community.redFlags.length > 0 ? (
        <div className="mt-3">
          <MemeRedFlags flags={community.redFlags} />
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {community.url ? (
          <a
            href={community.url}
            target="_blank"
            rel="nofollow noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-gold-fill px-4 text-sm font-semibold text-gold-ink hover:bg-[var(--color-gold-fill-hover)]"
          >
            Join
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        ) : (
          <p className="text-sm text-muted">No public link is listed.</p>
        )}
        <SaveButton kind="community" id={community.slug} name={community.name} variant="label" />
      </div>
    </article>
  );
}

function Initials({ name }: { name: string }) {
  const words = name.replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/).filter(Boolean);
  const letters = words.length >= 2 ? words[0][0] + words[1][0] : (words[0] ?? "MC").slice(0, 2);
  return (
    <div
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-2 text-xs font-medium tracking-wide text-muted"
    >
      {letters.toUpperCase()}
    </div>
  );
}

function matchesQuery(community: MemeCommunityView, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [
    community.name,
    community.description,
    community.language ?? "",
    MEME_PLATFORM_LABELS[community.platform],
    MEME_KIND_LABELS[community.kind],
    ...community.coins,
    ...community.chains.map((chain) => MEME_CHAIN_LABELS[chain]),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(needle);
}

function compareCommunities(a: MemeCommunityView, b: MemeCommunityView, sort: MemeCommunitySort): number {
  if (sort === "members") {
    const left = a.memberSortValue ?? -1;
    const right = b.memberSortValue ?? -1;
    if (left !== right) return right - left;
  }
  if (sort === "active") {
    const left = a.lastPublicPost ? Date.parse(a.lastPublicPost) : 0;
    const right = b.lastPublicPost ? Date.parse(b.lastPublicPost) : 0;
    if (left !== right) return right - left;
  }
  return a.name.localeCompare(b.name);
}
