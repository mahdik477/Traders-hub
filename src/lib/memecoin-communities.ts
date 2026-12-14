// Loads every `memecoin-communities-data-*.json` file in the project root.
// To add a community, drop a new file next to the others and redeploy.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  MEME_CHAIN_LABELS,
  MEME_KIND_LABELS,
  MEME_PLATFORM_LABELS,
  MEME_PRICE_LABELS,
  MEME_RED_FLAG_LABELS,
  type MemeChain,
  type MemeCommunityView,
  type MemeKind,
  type MemePlatform,
  type MemePrice,
  type MemeRedFlag,
} from "./memecoin-community-types";

type RawFile = {
  _notes?: {
    last_verified?: string | null;
    member_count_exact?: number | null;
    last_public_post_utc?: string | null;
  };
  group: {
    slug: string;
    name: string;
    platform?: string;
    kind?: string;
    description?: string | null;
    chains?: string[];
    coins?: string[];
    price?: string;
    price_label?: string | null;
    member_count?: string | null;
    member_count_as_of?: string | null;
    language?: string | null;
    posts_per_day?: string | null;
    red_flags?: string[];
    url?: string | null;
    logo?: string | null;
    rank?: number | null;
  };
};

const DATA_FILE_PATTERN = /^memecoin-communities-data-.+\.json$/i;

function loadCommunities(): { communities: MemeCommunityView[]; lastVerified: string | null } {
  const dir = process.cwd();
  const files = readdirSync(/*turbopackIgnore: true*/ dir)
    .filter((file) => DATA_FILE_PATTERN.test(file))
    .sort();

  let lastVerified = "";
  const communities = files.map((file) => {
    let data: RawFile;
    try {
      data = JSON.parse(readFileSync(path.join(/*turbopackIgnore: true*/ dir, file), "utf-8"));
    } catch (err) {
      throw new Error(`Could not read meme community file "${file}": ${err}`);
    }
    const verified = data?._notes?.last_verified?.trim() ?? "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(verified) && verified > lastVerified) lastVerified = verified;
    const group = data?.group;
    if (!group?.slug || !group.name) {
      throw new Error(`Meme community file "${file}" is missing "group.slug" or "group.name".`);
    }
    if (!/^[a-z0-9-]+$/.test(group.slug)) {
      throw new Error(
        `Meme community file "${file}": "slug" must use only lowercase letters, numbers and dashes.`,
      );
    }
    return buildCommunity(file, group, verified, data._notes);
  });

  const slugs = communities.map((community) => community.slug);
  const duplicate = slugs.find((slug, index) => slugs.indexOf(slug) !== index);
  if (duplicate) throw new Error(`Two meme community files use the slug "${duplicate}".`);

  return {
    communities: communities.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name)),
    lastVerified: lastVerified || null,
  };
}

function buildCommunity(
  file: string,
  group: RawFile["group"],
  checkedOn: string,
  notes: RawFile["_notes"],
): MemeCommunityView {
  const platform = group.platform as MemePlatform;
  if (!MEME_PLATFORM_LABELS[platform]) {
    throw new Error(`Meme community file "${file}" has an unknown platform "${group.platform}".`);
  }
  const kind = group.kind as MemeKind;
  if (!MEME_KIND_LABELS[kind]) {
    throw new Error(`Meme community file "${file}" has an unknown kind "${group.kind}".`);
  }
  const price = group.price as MemePrice;
  if (!MEME_PRICE_LABELS[price]) {
    throw new Error(`Meme community file "${file}" has an unknown price "${group.price}".`);
  }
  const chains = (group.chains ?? []).filter((chain): chain is MemeChain =>
    Boolean(MEME_CHAIN_LABELS[chain as MemeChain]),
  );
  const redFlags = (group.red_flags ?? []).filter((flag): flag is MemeRedFlag =>
    Boolean(MEME_RED_FLAG_LABELS[flag as MemeRedFlag]),
  );
  const memberCount = group.member_count?.trim() || null;
  const exact = typeof notes?.member_count_exact === "number" ? notes.member_count_exact : null;
  const lastPost = notes?.last_public_post_utc?.trim() || null;
  return {
    slug: group.slug,
    name: group.name,
    platform,
    kind,
    description: group.description?.trim() || "",
    chains,
    coins: (group.coins ?? []).map((coin) => coin.trim()).filter(Boolean),
    price,
    priceLabel: group.price_label?.trim() || MEME_PRICE_LABELS[price],
    memberCount,
    memberSortValue: memberSortValue(memberCount, exact),
    memberCountAsOf: memberCount ? group.member_count_as_of?.trim() || null : null,
    language: group.language?.trim() || null,
    postsPerDay: group.posts_per_day?.trim() || null,
    redFlags,
    url: safeLink(group.url),
    logo: group.logo?.trim() || null,
    checkedOn: /^\d{4}-\d{2}-\d{2}$/.test(checkedOn) ? checkedOn : null,
    lastPublicPost: lastPost && !Number.isNaN(Date.parse(lastPost)) ? lastPost : null,
    rank: typeof group.rank === "number" ? group.rank : 100,
  };
}

/** Exact integer when we have one. Otherwise the abbreviation, for ordering only. */
function memberSortValue(display: string | null, exact: number | null): number | null {
  if (typeof exact === "number" && Number.isFinite(exact)) return exact;
  if (!display) return null;
  const match = display.replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*([KMB])?/i);
  if (!match) return null;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount)) return null;
  const unit = (match[2] || "").toUpperCase();
  const mult = unit === "K" ? 1_000 : unit === "M" ? 1_000_000 : unit === "B" ? 1_000_000_000 : 1;
  return amount * mult;
}

function safeLink(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : null;
  } catch {
    return null;
  }
}

const loaded = loadCommunities();

export const memeCommunities: MemeCommunityView[] = loaded.communities;

const memeCommunitiesBySlug = new Map(memeCommunities.map((community) => [community.slug, community]));

export function getMemeCommunity(slug: string): MemeCommunityView | undefined {
  return memeCommunitiesBySlug.get(slug);
}

/** Newest `_notes.last_verified` across the directory, or null if none are dated. */
export const memeCommunitiesLastVerified: string | null = loaded.lastVerified;

/** Other communities that share a coin, then a chain, then a kind. */
export function relatedMemeCommunities(community: MemeCommunityView, limit = 4): MemeCommunityView[] {
  const others = memeCommunities.filter((item) => item.slug !== community.slug);
  const scored = others
    .map((item) => {
      const sharedCoin = item.coins.some((coin) => community.coins.includes(coin));
      const sharedChain = item.chains.some((chain) => community.chains.includes(chain));
      const sharedKind = item.kind === community.kind;
      const score = (sharedCoin ? 4 : 0) + (sharedChain ? 2 : 0) + (sharedKind ? 1 : 0);
      return { item, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
  return scored.slice(0, limit).map((row) => row.item);
}
