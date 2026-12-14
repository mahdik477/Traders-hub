// How the meme-coin community directory combines ticks.
// Within Platform, Kind, Chain, Price and Language, ticked options combine with OR.
// Across those groups, and with search and "hide red flags", they combine with AND.
// Nothing ticked in a group means that group does not filter.
// Sort, page and the search box are handled by the directory, not here,
// except that this file reads and writes them so a link can be shared.

const PLATFORMS = ["telegram", "reddit"];
const KINDS = ["discussion", "calls", "official-coin", "chain-community", "news"];
const CHAINS = ["solana", "ethereum", "base", "bnb", "ton", "multi"];
const PRICES = ["free", "paid", "free-and-vip"];
const SORTS = ["name", "members", "active"];
const PLATFORM_SET = new Set(PLATFORMS);
const KIND_SET = new Set(KINDS);
const CHAIN_SET = new Set(CHAINS);
const PRICE_SET = new Set(PRICES);

export function emptyMemeCommunityFilters() {
  return {
    platforms: [],
    kinds: [],
    chains: [],
    prices: [],
    languages: [],
    hideRedFlags: false,
    query: "",
    sort: "name",
    page: 1,
  };
}

function parseAllowed(raw, allowed, order) {
  if (!raw) return [];
  const picked = new Set();
  for (const part of raw.split(",")) {
    const value = part.trim();
    if (allowed.has(value)) picked.add(value);
  }
  return order.filter((value) => picked.has(value));
}

function parseLanguages(raw) {
  if (!raw) return [];
  const picked = [];
  for (const part of raw.split(",")) {
    const value = part.trim();
    if (!value || value.toLowerCase() === "any" || picked.includes(value)) continue;
    picked.push(value);
  }
  return picked.sort((a, b) => a.localeCompare(b));
}

export function memeCommunityFiltersFromSearch(search) {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const sort = params.get("sort") ?? "name";
  const page = Number(params.get("page") ?? "1");
  return {
    platforms: parseAllowed(params.get("platform"), PLATFORM_SET, PLATFORMS),
    kinds: parseAllowed(params.get("kind"), KIND_SET, KINDS),
    chains: parseAllowed(params.get("chain"), CHAIN_SET, CHAINS),
    prices: parseAllowed(params.get("price"), PRICE_SET, PRICES),
    languages: parseLanguages(params.get("language")),
    hideRedFlags: params.get("flags") === "hide",
    query: params.get("q") ?? "",
    sort: SORTS.includes(sort) ? sort : "name",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export function memeCommunityFiltersToSearch(filters) {
  const params = new URLSearchParams();
  const platforms = PLATFORMS.filter((value) => filters.platforms.includes(value));
  const kinds = KINDS.filter((value) => filters.kinds.includes(value));
  const chains = CHAINS.filter((value) => filters.chains.includes(value));
  const prices = PRICES.filter((value) => filters.prices.includes(value));
  if (platforms.length) params.set("platform", platforms.join(","));
  if (kinds.length) params.set("kind", kinds.join(","));
  if (chains.length) params.set("chain", chains.join(","));
  if (prices.length) params.set("price", prices.join(","));
  if (filters.languages.length) {
    params.set("language", [...filters.languages].sort((a, b) => a.localeCompare(b)).join(","));
  }
  if (filters.hideRedFlags) params.set("flags", "hide");
  const query = filters.query.trim();
  if (query) params.set("q", query);
  if (filters.sort && filters.sort !== "name") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params.toString();
}

export function memeCommunityFilterTickCount(filters) {
  return (
    filters.platforms.length +
    filters.kinds.length +
    filters.chains.length +
    filters.prices.length +
    filters.languages.length +
    (filters.hideRedFlags ? 1 : 0)
  );
}

/** Structured filters only. Search text is applied by the directory. */
export function memeCommunityMatchesFilters(community, filters) {
  if (filters.platforms.length > 0 && !filters.platforms.includes(community.platform)) return false;
  if (filters.kinds.length > 0 && !filters.kinds.includes(community.kind)) return false;
  if (filters.chains.length > 0 && !filters.chains.some((chain) => community.chains.includes(chain))) return false;
  if (filters.prices.length > 0 && !filters.prices.includes(community.price)) return false;
  if (filters.languages.length > 0 && !filters.languages.includes(community.language)) return false;
  if (filters.hideRedFlags && community.redFlags.length > 0) return false;
  return true;
}
