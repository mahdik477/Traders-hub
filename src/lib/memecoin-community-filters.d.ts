import type { MemeChain, MemeCommunityView, MemeKind, MemePlatform, MemePrice } from "./memecoin-community-types";

export type MemeCommunitySort = "name" | "members" | "active";

export type MemeCommunityFilterSelection = {
  platforms: MemePlatform[];
  kinds: MemeKind[];
  chains: MemeChain[];
  prices: MemePrice[];
  languages: string[];
  hideRedFlags: boolean;
  query: string;
  sort: MemeCommunitySort;
  page: number;
};

export function emptyMemeCommunityFilters(): MemeCommunityFilterSelection;

export function memeCommunityFiltersFromSearch(search: string): MemeCommunityFilterSelection;

export function memeCommunityFiltersToSearch(filters: MemeCommunityFilterSelection): string;

export function memeCommunityFilterTickCount(
  filters: Pick<
    MemeCommunityFilterSelection,
    "platforms" | "kinds" | "chains" | "prices" | "languages" | "hideRedFlags"
  >,
): number;

export function memeCommunityMatchesFilters(
  community: Pick<MemeCommunityView, "platform" | "kind" | "chains" | "price" | "language" | "redFlags">,
  filters: Pick<
    MemeCommunityFilterSelection,
    "platforms" | "kinds" | "chains" | "prices" | "languages" | "hideRedFlags"
  >,
): boolean;
