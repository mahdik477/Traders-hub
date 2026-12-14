import { memeCommunityFiltersFromSearch, memeCommunityFiltersToSearch } from "./memecoin-community-filters";

/** Detail link that remembers the directory filters in `from`. */
export function memeCommunityDetailHref(slug: string, listingSearch: string): string {
  const path = `/crypto/communities/${slug}`;
  if (!listingSearch) return path;
  return `${path}?from=${encodeURIComponent(listingSearch)}`;
}

/** Directory link restored from a detail page's `from` query, or the plain directory. */
export function memeCommunityListingHref(from: string | null | undefined): string {
  if (!from) return "/crypto/communities";
  let raw = from;
  try {
    raw = decodeURIComponent(from);
  } catch {
    return "/crypto/communities";
  }
  if (!raw || raw.length > 500) return "/crypto/communities";
  const filters = memeCommunityFiltersFromSearch(raw);
  const qs = memeCommunityFiltersToSearch(filters);
  return qs ? `/crypto/communities?${qs}` : "/crypto/communities";
}
