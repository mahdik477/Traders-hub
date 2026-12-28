#!/usr/bin/env node
// Checks every listing data file (propfirms-data-*.json, courses-data-*.json,
// providers-data-*.json, brokers-data-*.json, tools-data-*.json,
// signal-groups-data-*.json, memecoin-communities-data-*.json) for mistakes
// before they reach the live site.
//
//   npm run check:data            -> check all files, print a report
//   node scripts/check-data.mjs --hook
//                                 -> used by Claude Code after it edits a file.
//                                    Reads the edit from stdin and only runs when
//                                    a data file was touched.
//
// It also scans the text inside pages and components (src/) for banned
// wording - see scanPageWording().
//
// ERRORS block a release (wrong shape, banned wording, broken links).
// WARNINGS are things a human should look at (stale prices, missing fields).

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { signalFiltersFromSearch, signalGroupMatchesFilters } from "../src/lib/signal-group-filters.mjs";
import { memeCommunityFiltersFromSearch, memeCommunityMatchesFilters } from "../src/lib/memecoin-community-filters.mjs";

const ROOT =
  process.env.CLAUDE_PROJECT_DIR ||
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const PROP_PATTERN = /^propfirms-data-.+\.json$/i;
const COURSE_PATTERN = /^courses-data-.+\.json$/i;
// A "provider" sells several distinct courses under one brand (e.g. Sharper
// Trades) rather than one course on its own — see provider-types.ts.
const PROVIDER_PATTERN = /^providers-data-.+\.json$/i;
const BROKER_PATTERN = /^brokers-data-.+\.json$/i;
const TOOL_PATTERN = /^tools-data-.+\.json$/i;
const SIGNAL_PATTERN = /^signal-groups-data-.+\.json$/i;
const MEME_PATTERN = /^memecoin-communities-data-.+\.json$/i;
const STALE_AFTER_DAYS = 30;

// Keep in sync with BrokerMarket in src/lib/broker-types.ts.
const KNOWN_BROKER_MARKETS = new Set(["stocks", "options", "futures", "forex", "bonds", "funds", "crypto", "cfds"]);
// Keep in sync with BrokerCategory in src/lib/broker-types.ts.
const KNOWN_BROKER_CATEGORIES = new Set(["cfd", "stocks", "crypto"]);
const RESERVED_BROKER_IDS = new Set(["cfd", "stocks", "crypto"]);

// Keep in sync with the signal-group unions in src/lib/signal-group-types.ts.
// A listing stores one price and one language. The directory can tick several:
// style, price and language ticks combine with OR inside the group and AND
// across groups. Extras are AND (every ticked extra must be on the group).
// The rules themselves are checked in checkSignalFilterRules().
const KNOWN_SIGNAL_MARKETS = new Set([
  "gold",
  "forex-majors",
  "forex-minors",
  "indices",
  "crypto",
  "oil",
  "stocks-options",
]);
const KNOWN_SIGNAL_STYLES = new Set(["scalping", "day-trading", "swing"]);
const KNOWN_SIGNAL_PRICES = new Set(["free", "paid", "free-and-vip"]);
const KNOWN_SIGNAL_EXTRAS = new Set(["education", "copy-trading", "prop-firm"]);
const KNOWN_MEME_PLATFORMS = new Set(["telegram", "reddit"]);
const KNOWN_MEME_KINDS = new Set(["discussion", "calls", "official-coin", "chain-community", "news"]);
const KNOWN_MEME_CHAINS = new Set(["solana", "ethereum", "base", "bnb", "ton", "multi"]);
const KNOWN_MEME_PRICES = new Set(["free", "paid", "free-and-vip"]);
const KNOWN_MEME_FLAGS = new Set(["paid-promotions", "pump-language", "dm-admin", "referral-heavy", "new-account"]);
const KNOWN_MEME_COUNT_TYPES = new Set(["members", "subscribers", "weekly visitors"]);

// Keep in sync with ToolCategory in src/lib/tool-types.ts.
const KNOWN_TOOL_CATEGORIES = new Set([
  "charting",
  "indicators",
  "backtesting",
  "journals",
  "automation",
  "vps",
  "market-data",
  "copiers",
  "wallets",
]);

// Keep in sync with CourseMarket in src/lib/course-types.ts.
const KNOWN_MARKETS = new Set(["forex", "futures", "options", "stocks", "crypto", "commodities"]);

// Keep in sync with the *_LABELS records in src/lib/strategy-types.ts.
const STRATEGY_FILE = "strategies-data.json";
const KNOWN_STRATEGY_TIERS = new Set(["free", "intermediate", "advanced"]);
const KNOWN_STRATEGY_DIFFICULTY = new Set(["beginner", "intermediate", "advanced"]);
const KNOWN_STRATEGY_MARKETS = new Set(["forex", "stocks", "crypto", "futures", "commodities", "etfs"]);
const KNOWN_STRATEGY_CATEGORIES = new Set([
  "trend_following",
  "mean_reversion",
  "breakout",
  "price_action",
  "momentum",
  "volume_order_flow",
  "market_structure",
  "quantitative",
]);
const KNOWN_STRATEGY_EXECUTION = new Set(["mechanical", "semi_mechanical", "discretionary"]);
const KNOWN_STRATEGY_EVIDENCE = new Set(["strong", "mixed", "weak", "little"]);

function checkMarkets(file, where, markets) {
  if (markets == null) return;
  if (!Array.isArray(markets)) return err(file, `${where}.markets must be a list`);
  for (const m of markets) {
    if (!KNOWN_MARKETS.has(m))
      err(file, `${where}.markets has "${m}" - must be one of ${[...KNOWN_MARKETS].join(", ")}`);
  }
}

// Wording we never publish (see CLAUDE.md "Non-negotiable constraints").
const BANNED = [
  [/guaranteed?\s+(profits?|returns?|income|payouts?|results?|funding)/i, "promises a guaranteed outcome"],
  [/\brisk[\s-]?free\b/i, "says trading is risk-free"],
  [/\bwin[\s-]?rate\b/i, "shows a win rate"],
  [/\bcan'?t\s+lose\b|\bno[\s-]?lose\b/i, "implies you can't lose"],
  [/\bget\s+rich\b/i, "get-rich wording"],
  [/\b\d{2,3}\s?%\s+accura(te|cy)\b/i, "claims an accuracy score"],
];
// Wording that is sometimes fine but needs a human look.
const REVIEW = [
  [/\bprofitable\b/i, "uses the word 'profitable'"],
  [/\bpassive income\b/i, "uses 'passive income'"],
  [/\bAlpha (Futures|Capital)\b/, "mentions Alpha Futures / Alpha Capital (we list Alpha Funded)"],
];
// Wording checked in text typed straight into pages and components (see
// scanPageWording below). Same rules as BANNED, except "win rate" is fine on
// its own in a lesson ("a low win rate can still be sound"); what we never
// show is a win-rate *number*, so only that is flagged here.
const PAGE_BANNED = [
  [/guaranteed?\s+(profits?|returns?|income|payouts?|results?|funding)/i, "promises a guaranteed outcome"],
  [/\brisk[\s-]?free\b/i, "says trading is risk-free"],
  [/%\s*(win[\s-]?rate|winning trades|accura(te|cy))/i, "shows a win-rate or accuracy number"],
  [/\bwin[\s-]?rate\s*(of|is|was|at)?\s*[:=]?\s*(\d|$)/i, "shows a win-rate number"],
  [/\bcan'?t\s+lose\b|\bno[\s-]?lose\b/i, "implies you can't lose"],
  [/\bget\s+rich\b/i, "get-rich wording"],
];
const PAGE_REVIEW = [
  [/\bpassive income\b/i, "uses 'passive income'"],
  [/\bAlpha (Futures|Capital)\b/, "mentions Alpha Futures / Alpha Capital (we list Alpha Funded)"],
];
// Words that usually mean we're warning a beginner, not making a claim
// ("No strategy is risk-free", "beware of guaranteed profits").
const CAUTION_WORDS =
  /\b(no|not|never|nobody|nothing|none|neither|nor|don'?t|doesn'?t|isn'?t|aren'?t|won'?t|wasn'?t|cannot|without|avoid|beware|warning|careful|scams?|scammers?|red[\s-]flags?|claims?|claiming|claimed|promis\w*|myths?|false|fake|misleading|suspicious)\b/i;
const SOURCE_DIR = "src";
const SOURCE_EXT = /\.(tsx?|jsx?|mjs)$/i;
// Fields where quoting someone else is expected; banned wording here is a
// warning (we may be quoting the provider) rather than an error.
const QUOTE_FIELDS = new Set(["quote", "name_note"]);

const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);

const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const isNumOrNull = (v) => v === null || v === undefined || isNum(v);
// Prop firm rules have three kinds of "empty": "n/a" (doesn't apply to this
// account type), "none" (the firm says there's no such rule) and null (not
// confirmed yet).
const EMPTY = new Set(["n/a", "none"]);
const isRuleValue = (v) => isNumOrNull(v) || EMPTY.has(v);
const RULE_HINT = `a number, "n/a" (doesn't apply), "none" (firm says there is none) or null (not confirmed)`;

function checkLink(file, field, url) {
  if (url === null || url === undefined || url === "") return;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") err(file, `${field} should start with https:// (got "${url}")`);
  } catch {
    err(file, `${field} is not a valid web address: "${url}"`);
  }
}

// A rating from any review platform (Trustpilot, Whop, ...) — same shape,
// same checks either way.
function checkRating(file, field, r) {
  if (!r) return;
  checkLink(file, `${field}.url`, r.url);
  if (!isNum(r.rating) || r.rating < 0 || r.rating > 5) err(file, `${field}.rating must be between 0 and 5`);
}

function checkPromo(file, market) {
  const { promo_percent: pct, promo_ends: ends } = market;
  if (pct != null && !(typeof pct === "number" && pct > 0 && pct < 100)) err(file, `"promo_percent" must be a number between 0 and 100`);
  if (ends != null && (!/^\d{4}-\d{2}-\d{2}$/.test(ends) || Number.isNaN(new Date(ends).getTime())))
    err(file, `"promo_ends" is not a date (use YYYY-MM-DD)`);
  else if (ends && ends < new Date().toISOString().slice(0, 10)) warn(file, `offer ended ${ends} - remove it or re-check the firm's site`);
}

function checkCurrency(file, code) {
  try {
    new Intl.NumberFormat("en-US", { style: "currency", currency: code });
  } catch {
    err(file, `currency "${code}" is not a valid 3-letter currency code (e.g. USD, EUR)`);
  }
}

function checkVerified(file, notes) {
  const p = notes?.promo_checked;
  if (p != null && (!/^\d{4}-\d{2}-\d{2}$/.test(p) || Number.isNaN(new Date(p).getTime())))
    err(file, `"_notes.promo_checked" is not a date (use YYYY-MM-DD)`);
  const d = notes?.last_verified;
  if (!d) {
    warn(file, `no "_notes.last_verified" date - add the date you checked the provider's site`);
    return;
  }
  const age = (Date.now() - new Date(d).getTime()) / 86_400_000;
  if (Number.isNaN(age)) err(file, `"_notes.last_verified" is not a date (use YYYY-MM-DD)`);
  else if (age > STALE_AFTER_DAYS)
    warn(file, `prices last verified ${d} (${Math.floor(age)} days ago) - re-check the live pricing page`);
}

// Walk every string in the file and scan its wording.
function scanWording(file, value, trail = []) {
  if (typeof value === "string") {
    const field = trail[trail.length - 1];
    if (trail[0] === "_notes") return;
    for (const [re, why] of BANNED) {
      if (re.test(value)) {
        const where = trail.join(".");
        if (QUOTE_FIELDS.has(field)) warn(file, `${where} ${why} (quoted text - check it's clearly attributed): "${value}"`);
        else err(file, `${where} ${why}: "${value}"`);
      }
    }
    for (const [re, why] of REVIEW) {
      if (re.test(value) && field !== "name_note") warn(file, `${trail.join(".")} ${why}: "${value}"`);
    }
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => scanWording(file, v, [...trail, String(i)]));
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) scanWording(file, v, [...trail, k]);
  }
}

// Which countries a firm accepts. Codes are ISO 3166-1 alpha-2 (US, GB, AE...),
// so a future "where are you from?" filter can use them directly.
function checkCountries(file, c) {
  if (!c) return warn(file, `no "firm.countries" - add which countries the firm does and doesn't accept`);
  for (const key of ["restricted", "allowed_only"]) {
    const list = c[key];
    if (list == null) continue;
    if (!Array.isArray(list)) {
      err(file, `firm.countries.${key} must be a list of country codes or null`);
      continue;
    }
    for (const code of list) {
      if (!/^[A-Z]{2}$/.test(code)) err(file, `firm.countries.${key}: "${code}" is not a 2-letter country code (e.g. "US", "AE")`);
    }
  }
  if (c.restricted == null && c.allowed_only == null)
    warn(file, `firm.countries has no restricted or allowed_only list - country rules not found yet`);
  checkLink(file, "firm.countries.source", c.source);
  if (!c.last_checked) warn(file, `firm.countries has no "last_checked" date`);
}

// Warning shown on firms whose recent Trustpilot reviews show many refused or
// withheld payouts. It must be dated and link to the reviews so visitors can check.
function checkReviewAlert(file, a) {
  if (a == null) return;
  if (!a.summary || typeof a.summary !== "string") err(file, `firm.review_alert.summary is missing`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.checked ?? "")) err(file, `firm.review_alert.checked must be a YYYY-MM-DD date`);
  if (!a.url) err(file, `firm.review_alert.url is missing - link to the reviews, newest first`);
  else if (!/^https:\/\/(www\.)?trustpilot\.com\/review\//.test(a.url))
    err(file, `firm.review_alert.url must be the firm's Trustpilot page (the box says "recent reviews on Trustpilot")`);
  checkLink(file, "firm.review_alert.url", a.url);
}

// Trustpilot / Google ratings shown in a firm's "Reviews" box. A missing
// rating needs a note saying why, because the note is shown instead.
function checkReviews(file, r) {
  if (!r) return warn(file, `no "firm.reviews" - add the Trustpilot and Google ratings`);
  for (const site of ["trustpilot", "google"]) {
    const v = r[site];
    const where = `firm.reviews.${site}`;
    if (v == null) {
      if (!r[`${site}_note`]) warn(file, `${where} is empty and has no ${site}_note saying why`);
      continue;
    }
    if (!isNum(v.rating) || v.rating < 0 || v.rating > 5) err(file, `${where}.rating must be a number from 0 to 5`);
    if (v.review_count != null && (!Number.isInteger(v.review_count) || v.review_count < 0))
      err(file, `${where}.review_count must be a whole number (no commas)`);
    checkLink(file, `${where}.url`, v.url);
    if (!v.checked) warn(file, `${where} has no "checked" date`);
    else if (Number.isNaN(new Date(v.checked).getTime())) err(file, `${where}.checked is not a date (use YYYY-MM-DD)`);
  }
  const quotes = r.trustpilot_quotes ?? [];
  if (!Array.isArray(quotes)) return err(file, `firm.reviews.trustpilot_quotes must be a list`);
  if (quotes.length > 3) warn(file, `firm.reviews.trustpilot_quotes has ${quotes.length} quotes - keep it to 3`);
  quotes.forEach((q, i) => {
    const where = `firm.reviews.trustpilot_quotes[${i}]`;
    if (!q.quote) err(file, `${where} has no quote text`);
    else if (q.quote.length > 300) warn(file, `${where} is ${q.quote.length} characters - use a shorter excerpt`);
    if (!q.author) err(file, `${where} has no author`);
    if (q.stars != null && (!Number.isInteger(q.stars) || q.stars < 1 || q.stars > 5)) err(file, `${where}.stars must be 1 to 5`);
    if (q.date && Number.isNaN(new Date(q.date).getTime())) err(file, `${where}.date is not a date (use YYYY-MM-DD)`);
    checkLink(file, `${where}.url`, q.url);
  });
  // A page showing only praise (or only complaints) reads as cherry-picked.
  const stars = quotes.map((q) => q.stars).filter((s) => s != null);
  if (stars.length >= 2 && (stars.every((s) => s >= 4) || stars.every((s) => s <= 2)))
    warn(file, `firm.reviews.trustpilot_quotes are all ${stars[0] >= 4 ? "positive" : "negative"} - aim for a range of opinions`);
}

function checkPropFirm(file, data) {
  const f = data?.firm;
  if (!f) return err(file, `missing top-level "firm"`);
  if (!/^[a-z0-9-]+$/.test(f.id ?? "")) err(file, `firm.id must be lowercase letters, numbers and dashes (got "${f.id}")`);
  if (!f.name) err(file, `firm.name is missing`);
  if (f.hidden !== undefined && typeof f.hidden !== "boolean")
    err(file, `firm.hidden must be true or false (got ${JSON.stringify(f.hidden)}) - only true takes the firm off the site`);
  if (!f.about) warn(file, `firm.about is empty - add a short description in our own words`);
  checkCurrency(file, f.currency);
  for (const m of f.markets ?? []) checkPromo(file, m);
  checkLink(file, "firm.website", f.website);
  checkLink(file, "firm.affiliate_link", f.affiliate_link);
  if (!f.affiliate_link && !f.website) warn(file, `no affiliate_link and no website - Visit site stays hidden`);
  if (f.platforms !== null && !Array.isArray(f.platforms)) err(file, `firm.platforms must be a list or null`);
  checkCountries(file, f.countries);
  checkReviews(file, f.reviews);
  checkReviewAlert(file, f.review_alert);
  if (f.logo) {
    if (!f.logo.startsWith("/")) err(file, `firm.logo should be a path under /public, e.g. "/funded-accounts/${f.id}-logo.png"`);
    else if (!existsSync(path.join(ROOT, "public", f.logo))) err(file, `firm.logo file not found: public${f.logo}`);
  } else warn(file, `no firm.logo - the page shows the firm's initials instead`);
  if (f.logo_bg != null && f.logo_bg !== "white" && f.logo_bg !== "dark")
    err(file, `firm.logo_bg must be "white", "dark" or left out (got "${f.logo_bg}")`);
  if (!Array.isArray(f.markets) || f.markets.length === 0) {
    warn(file, `firm.markets is empty - the card will not show a forex or futures pill`);
    return;
  }

  f.markets.forEach((m, mi) => {
    const at = `markets[${mi}]`;
    if (m.market !== "forex" && m.market !== "futures" && m.market !== "stocks")
      err(file, `${at}.market must be "forex", "futures" or "stocks" (got "${m.market}")`);
    if (!Array.isArray(m.programs) || m.programs.length === 0) {
      warn(file, `${at}.programs is empty - prices and rules are not confirmed`);
      return;
    }
    m.programs.forEach((p, pi) => {
      const pat = `${at}.programs[${pi}] (${p.program})`;
      if (!p.program) err(file, `${pat} has no "program" name`);
      (p.tiers ?? []).forEach((t, ti) => {
        const tat = `${pat}.tiers[${ti}] (${t.tier})`;
        if (t.billing != null && t.billing !== "one-time" && t.billing !== "monthly")
          err(file, `${tat}: billing must be "one-time" or "monthly" (got "${t.billing}")`);
        const unit = t.rules?.unit;
        if ((m.market === "forex" || m.market === "stocks") && unit !== "percent")
          err(file, `${tat}: ${m.market} rules must use "unit": "percent"`);
        if (m.market === "futures" && unit !== "usd") err(file, `${tat}: futures rules must use "unit": "usd"`);
        const split = t.rules?.profit_split_max;
        if (!isRuleValue(split) || (isNum(split) && (split <= 0 || split > 100))) err(file, `${tat}: profit_split_max must be ${RULE_HINT}, between 1 and 100`);
        for (const k of ["min_trading_days", "consistency_pct"]) {
          if (!isRuleValue(t.rules?.[k])) err(file, `${tat}: ${k} must be ${RULE_HINT}`);
        }
        const refund = t.rules?.fee_refund;
        // "No refund" is false (shown as a red "No"), so "none" isn't allowed here.
        if (!(refund == null || typeof refund === "boolean" || refund === "n/a"))
          err(file, `${tat}: fee_refund must be true, false, "n/a" or null (use false for "no refund")`);
        for (const k of ["consistency", "trading_period"]) {
          const v = t.rules?.[k];
          if (typeof v === "string" && v.trim() === "") err(file, `${tat}: ${k} is an empty string - use null if not confirmed`);
        }
        if (unit === "percent") {
          for (const k of ["phase1_target", "phase2_target", "phase3_target", "funded_target", "daily_loss", "max_loss"]) {
            const v = t.rules[k];
            if (!isRuleValue(v)) err(file, `${tat}: ${k} must be ${RULE_HINT}`);
            else if (isNum(v) && (v <= 0 || v > 50)) err(file, `${tat}: ${k} = ${v}% looks wrong (forex rules are % of account size)`);
          }
          // One-phase and instant programs have no Phase 2 target.
          if ((p.program === "1-step" || p.program === "instant") && t.rules.phase2_target === null)
            warn(file, `${tat}: phase2_target is null - use "n/a" (a ${p.program} program has no Phase 2)`);
        }
        if (!Array.isArray(t.accounts) || t.accounts.length === 0) return err(file, `${tat} has no accounts`);
        const seen = new Set();
        t.accounts.forEach((a) => {
          const aat = `${tat} $${a.size}`;
          if (!isNum(a.size) || a.size <= 0) err(file, `${tat}: account size must be a positive number`);
          if (seen.has(a.size)) err(file, `${aat} is listed twice`);
          seen.add(a.size);
          if (!isNumOrNull(a.promo) || !isNumOrNull(a.standard)) err(file, `${aat}: prices must be numbers (no currency symbols) or null`);
          if (a.promo == null && a.standard == null) warn(file, `${aat} has no price`);
          if (isNum(a.promo) && isNum(a.standard) && a.promo >= a.standard)
            err(file, `${aat}: promo price (${a.promo}) should be lower than the standard price (${a.standard})`);
          if (unit === "usd") {
            for (const k of ["profit_target", "daily_loss", "max_loss", "max_contracts", "payout_cap"]) {
              if (!isRuleValue(a[k])) err(file, `${aat}: ${k} must be ${RULE_HINT}`);
            }
            for (const k of ["profit_target", "daily_loss", "max_loss", "payout_cap"]) {
              if (isNum(a[k]) && a[k] >= a.size) err(file, `${aat}: ${k} (${a[k]}) is bigger than the account - futures rules are USD amounts`);
            }
          }
        });
      });
    });
  });
}

function checkCourse(file, data) {
  const c = data?.course;
  if (!c) return err(file, `missing top-level "course"`);
  if (!/^[a-z0-9-]+$/.test(c.id ?? "")) err(file, `course.id must be lowercase letters, numbers and dashes (got "${c.id}")`);
  if (!c.name) err(file, `course.name is missing`);
  if (!c.about) warn(file, `course.about is empty`);
  if (c.logo) {
    if (!c.logo.startsWith("/")) err(file, `course.logo should be a path under /public, e.g. "/courses/name-logo.webp"`);
    else if (!existsSync(path.join(ROOT, "public", c.logo))) err(file, `course.logo file not found: public${c.logo}`);
  }
  if (c.logo_bg != null && c.logo_bg !== "white" && c.logo_bg !== "dark")
    err(file, `course.logo_bg must be "white", "dark" or left out (got "${c.logo_bg}")`);
  checkLink(file, "course.website", c.website);
  checkLink(file, "course.affiliate_link", c.affiliate_link);
  checkLink(file, "course.instructor.link", c.instructor?.link);
  checkRating(file, "course.trustpilot", c.trustpilot);
  checkRating(file, "course.whop", c.whop);
  checkLink(file, "course.broker_partnership.url", c.broker_partnership?.url);
  if (c.broker_partnership && !c.broker_partnership.broker_name)
    err(file, `course.broker_partnership has no "broker_name"`);
  (c.testimonials ?? []).forEach((t, i) => {
    if (!t.source) err(file, `testimonials[${i}] has no "source" - every quote must say where it came from`);
  });
  if (!Array.isArray(c.pricing) || c.pricing.length === 0) warn(file, `no pricing listed`);
  (c.pricing ?? []).forEach((p, i) => checkLink(file, `pricing[${i}].link`, p.link));
  checkMarkets(file, "course", c.markets);
  if (!c.markets || c.markets.length === 0) warn(file, `course.markets is empty - the course won't show up under any market filter`);
}

// One course inside a multi-course provider — same spirit as checkCourse's
// per-course checks, minus the fields a provider supplies once for all its
// courses (logo, trustpilot, top-level website).
function checkProviderCourse(file, c) {
  const where = `course "${c.slug}"`;
  if (!/^[a-z0-9-]+$/.test(c.slug ?? "")) err(file, `${where}: slug must be lowercase letters, numbers and dashes (got "${c.slug}")`);
  if (!c.name) err(file, `${where}: name is missing`);
  if (!c.about) warn(file, `${where}: about is empty`);
  checkLink(file, `${where}.website`, c.website);
  (c.instructors ?? []).forEach((instr, i) => checkLink(file, `${where}.instructors[${i}].link`, instr.link));
  (c.testimonials ?? []).forEach((t, i) => {
    if (!t.source) err(file, `${where}.testimonials[${i}] has no "source" - every quote must say where it came from`);
  });
  if (!Array.isArray(c.pricing) || c.pricing.length === 0) warn(file, `${where}: no pricing listed`);
  checkMarkets(file, where, c.markets);
  if (!c.markets || c.markets.length === 0) warn(file, `${where}.markets is empty - it won't show up under any market filter`);
}

function checkProvider(file, data) {
  const p = data?.provider;
  if (!p) return err(file, `missing top-level "provider"`);
  if (!/^[a-z0-9-]+$/.test(p.id ?? "")) err(file, `provider.id must be lowercase letters, numbers and dashes (got "${p.id}")`);
  if (!p.name) err(file, `provider.name is missing`);
  if (!p.about) warn(file, `provider.about is empty`);
  if (p.logo) {
    if (!p.logo.startsWith("/")) err(file, `provider.logo should be a path under /public, e.g. "/courses/name-logo.webp"`);
    else if (!existsSync(path.join(ROOT, "public", p.logo))) err(file, `provider.logo file not found: public${p.logo}`);
  }
  checkLink(file, "provider.website", p.website);
  checkLink(file, "provider.affiliate_link", p.affiliate_link);
  checkRating(file, "provider.trustpilot", p.trustpilot);
  checkRating(file, "provider.whop", p.whop);
  if (p.logo_bg != null && p.logo_bg !== "white" && p.logo_bg !== "dark")
    err(file, `provider.logo_bg must be "white", "dark" or left out (got "${p.logo_bg}")`);
  (p.partner_firms ?? []).forEach((f, i) => {
    if (!f.name) err(file, `provider.partner_firms[${i}] has no "name"`);
  });
  if (!Array.isArray(p.courses) || p.courses.length === 0) return err(file, `provider.courses must be a non-empty list`);
  const slugs = new Set();
  for (const c of p.courses) {
    if (slugs.has(c.slug)) err(file, `two courses share the slug "${c.slug}"`);
    slugs.add(c.slug);
    checkProviderCourse(file, c);
  }
}

function checkBroker(file, data) {
  const b = data?.broker;
  if (!b) return err(file, `missing top-level "broker"`);
  if (!/^[a-z0-9-]+$/.test(b.id ?? "")) err(file, `broker.id must be lowercase letters, numbers and dashes (got "${b.id}")`);
  if (RESERVED_BROKER_IDS.has(b.id)) err(file, `broker.id "${b.id}" is reserved for a Brokers tab (/brokers/${b.id})`);
  if (!b.name) err(file, `broker.name is missing`);
  if (!KNOWN_BROKER_CATEGORIES.has(b.category))
    err(file, `broker.category "${b.category ?? ""}" must be one of ${[...KNOWN_BROKER_CATEGORIES].join(", ")}`);
  if (!b.about) warn(file, `broker.about is empty - add a short description in our own words`);
  if (b.logo) {
    if (!b.logo.startsWith("/")) err(file, `broker.logo should be a path under /public, e.g. "/brokers/name-logo.png"`);
    else if (!existsSync(path.join(ROOT, "public", b.logo))) err(file, `broker.logo file not found: public${b.logo}`);
  } else warn(file, `no broker.logo - the page shows the broker's initials instead`);
  if (b.logo_bg != null && b.logo_bg !== "white" && b.logo_bg !== "dark")
    err(file, `broker.logo_bg must be "white", "dark" or left out (got "${b.logo_bg}")`);
  checkCurrency(file, b.currency ?? "USD");
  if (!isNumOrNull(b.min_deposit) || (isNum(b.min_deposit) && b.min_deposit < 0))
    err(file, `broker.min_deposit must be a plain number (no currency symbol) or null`);
  if (b.deposit_label != null && typeof b.deposit_label !== "string")
    err(file, `broker.deposit_label must be text or left out`);
  if (b.spot_swap != null && typeof b.spot_swap !== "boolean")
    err(file, `broker.spot_swap must be true, false, or left out`);
  checkLink(file, "broker.website", b.website);
  checkLink(file, "broker.affiliate_link", b.affiliate_link);
  checkRating(file, "broker.trustpilot", b.trustpilot);
  if (!Array.isArray(b.markets) || b.markets.length === 0) warn(file, `broker.markets is empty - it won't show up under any market filter`);
  for (const m of b.markets ?? []) {
    if (!KNOWN_BROKER_MARKETS.has(m))
      err(file, `broker.markets has "${m}" - must be one of ${[...KNOWN_BROKER_MARKETS].join(", ")}`);
  }
  if (b.company_registration != null && typeof b.company_registration !== "string")
    err(file, `broker.company_registration must be text or left out`);
  if (!Array.isArray(b.regulators) || b.regulators.length === 0) {
    if (!b.company_registration) warn(file, `no broker.regulators - add who licenses the broker`);
  }
  (b.regulators ?? []).forEach((r, i) => {
    if (!r.regulator) err(file, `broker.regulators[${i}] has no "regulator"`);
    if (!/^[A-Z]{2}$/.test(r.country ?? "")) err(file, `broker.regulators[${i}].country must be a 2-letter country code (e.g. "GB")`);
    if (r.licence_number != null && typeof r.licence_number !== "string")
      err(file, `broker.regulators[${i}].licence_number must be text or left out`);
    checkLink(file, `broker.regulators[${i}].register_url`, r.register_url);
  });
  for (const flag of ["demo_account", "copy_trading", "mobile_app", "islamic_account", "negative_balance_protection", "open_to_uae", "aed_available", "fractional_shares", "futures_offered", "p2p", "staking"]) {
    if (b[flag] != null && typeof b[flag] !== "boolean") err(file, `broker.${flag} must be true, false, or left out`);
  }
  const countryBases = ["signup-form", "regulated-entity", "accepted-list", "restricted-list"];
  if (b.country_basis != null && !countryBases.includes(b.country_basis))
    err(file, `broker.country_basis must be one of ${countryBases.join(", ")}, or left out`);
  if ((b.country_basis === "signup-form" || b.country_basis === "accepted-list") && !Array.isArray(b.accepted_countries) && !Array.isArray(b.countries_accepted))
    err(file, `broker.country_basis is "${b.country_basis}" but no accepted country list is set`);
  if (b.country_basis === "restricted-list" && !Array.isArray(b.restricted_countries) && !Array.isArray(b.countries_excluded))
    err(file, `broker.country_basis is "restricted-list" but no restricted country list is set`);
  for (const listName of ["base_currencies", "countries_accepted", "countries_excluded", "accepted_countries", "restricted_countries"]) {
    if (b[listName] == null) continue;
    if (!Array.isArray(b[listName])) err(file, `broker.${listName} must be a list or left out`);
    else {
      for (const code of b[listName]) {
        if (!/^[A-Z]{2,3}$/.test(code ?? "")) err(file, `broker.${listName} has "${code}" - use a currency or country code`);
      }
    }
  }
  if (b.eurusd_spread_pips != null && !isNum(b.eurusd_spread_pips))
    err(file, `broker.eurusd_spread_pips must be a number or left out`);
  if (b.eurusd_spread_kind != null && b.eurusd_spread_kind !== "from" && b.eurusd_spread_kind !== "typical")
    err(file, `broker.eurusd_spread_kind must be "from" or "typical"`);
  if (b.commission_per_lot_side_usd != null && !isNum(b.commission_per_lot_side_usd))
    err(file, `broker.commission_per_lot_side_usd must be a number or left out`);
  if (b.gold_spread) {
    if (!isNum(b.gold_spread.value)) err(file, `broker.gold_spread.value must be a number`);
    if (b.gold_spread.unit !== "usd" && b.gold_spread.unit !== "pips")
      err(file, `broker.gold_spread.unit must be "usd" or "pips"`);
    if (b.gold_spread.kind !== "from" && b.gold_spread.kind !== "typical")
      err(file, `broker.gold_spread.kind must be "from" or "typical"`);
  }
  checkLink(file, "broker.proof_of_reserves_url", b.proof_of_reserves_url);
  (b.costs ?? []).forEach((g, i) => {
    if (!g.title) err(file, `broker.costs[${i}] has no "title"`);
    if (!Array.isArray(g.rows) || g.rows.length === 0) err(file, `broker.costs[${i}] has no rows`);
  });
  // Leverage is always shown with a risk warning; make sure one exists.
  if ((b.leverage ?? []).length > 0 && !b.leverage_note)
    warn(file, `broker.leverage has no leverage_note - the default risk warning will be shown`);
  if (b.leverage_summary != null && typeof b.leverage_summary !== "string")
    err(file, `broker.leverage_summary must be text or left out`);
  if (b.promotions != null && typeof b.promotions !== "string")
    err(file, `broker.promotions must be text or left out`);
  if (b.our_choice != null && typeof b.our_choice !== "boolean")
    err(file, `broker.our_choice must be true, false, or left out`);
  if (b.directory_pin != null && (!Number.isInteger(b.directory_pin) || b.directory_pin < 1))
    err(file, `broker.directory_pin must be a positive whole number or left out`);
  if (b.directory_pin != null && b.our_choice === true)
    err(file, `broker.directory_pin is for a slot after Recommended, so do not set both`);
  const mr = b.margin_rates;
  if (mr) {
    (mr.rows ?? []).forEach((r, i) => {
      if (!Array.isArray(r.values) || r.values.length !== (mr.columns ?? []).length)
        err(file, `broker.margin_rates.rows[${i}] needs one value per column (${(mr.columns ?? []).length})`);
    });
  }
}

function checkTool(file, data) {
  const t = data?.tool;
  if (!t) return err(file, `missing top-level "tool"`);
  if (!/^[a-z0-9-]+$/.test(t.slug ?? ""))
    err(file, `tool.slug must be lowercase letters, numbers and dashes (got "${t.slug}")`);
  const expected = file.replace(/^tools-data-/i, "").replace(/\.json$/i, "");
  if (t.slug && t.slug !== expected) err(file, `tool.slug "${t.slug}" should match the file name (${expected})`);
  if (!t.name) err(file, `tool.name is missing`);
  if (!t.description) err(file, `tool.description is empty - add a short description in our own words`);
  if (!KNOWN_TOOL_CATEGORIES.has(t.category))
    err(file, `tool.category "${t.category}" must be one of ${[...KNOWN_TOOL_CATEGORIES].join(", ")}`);
  if (!Array.isArray(t.features) || t.features.length === 0)
    warn(file, `tool.features is empty - add a few features from the official site`);
  if (!Array.isArray(t.plans)) err(file, `tool.plans must be a list (use [] when the price is unknown)`);
  else if (t.plans.length === 0) warn(file, `no confirmed price - tool.plans is empty`);
  (t.plans ?? []).forEach((p, i) => {
    if (!p.name) err(file, `tool.plans[${i}] has no name`);
    if (!p.price) err(file, `tool.plans[${i}] has no price`);
  });
  if (!Array.isArray(t.platforms)) err(file, `tool.platforms must be a list`);
  else if (t.platforms.length === 0) warn(file, `tool.platforms is empty`);
  checkLink(file, "tool.website", t.website);
  if (!t.website) err(file, `tool.website is missing - add the official homepage`);
  if (!t.affiliate_link) err(file, `tool.affiliate_link is missing - the Tools page only lists a tool that has the owner's affiliate link`);
  else checkLink(file, "tool.affiliate_link", t.affiliate_link);
  if (t.affiliate_link) warn(file, `affiliate_link is set - confirm it is the owner's link, not a commission rate`);
  if (t.priority != null && (!Number.isInteger(t.priority) || t.priority < 1))
    err(file, `tool.priority must be a whole number from 1 up`);
  if (t.logo) {
    if (typeof t.logo !== "string" || !t.logo.startsWith("/tools/"))
      err(file, `tool.logo must be a path under /tools/`);
    else if (!existsSync(path.join(ROOT, "public", t.logo)))
      warn(file, `tool.logo "${t.logo}" is not in public/`);
  }
  if (t.pricing_note != null && typeof t.pricing_note !== "string")
    err(file, `tool.pricing_note must be text or left out`);
}

// One strategy entry inside the single strategies-data.json file. Educational
// reference content, not a listing — so no affiliate link, no website, no
// logo checks here, but the banned-wording scan still applies (see scanWording
// below) and matters more than anywhere else on the site: this is exactly the
// content CLAUDE.md's "no guaranteed-return... never suggest a reader will
// profit" rule exists for.
function checkStrategyEntry(file, s, i) {
  const where = `strategies[${i}]`;
  if (!/^[a-z0-9-]+$/.test(s.slug ?? "")) err(file, `${where}.slug must be lowercase letters, numbers and dashes (got "${s.slug}")`);
  if (!s.ref_id) err(file, `${where}.ref_id is missing (e.g. "T1-01")`);
  if (!s.name) err(file, `${where}.name is missing`);
  if (!KNOWN_STRATEGY_TIERS.has(s.tier)) err(file, `${where}.tier "${s.tier}" must be one of ${[...KNOWN_STRATEGY_TIERS].join(", ")}`);
  if (!KNOWN_STRATEGY_CATEGORIES.has(s.category)) err(file, `${where}.category "${s.category}" is not a known category`);
  if (!KNOWN_STRATEGY_DIFFICULTY.has(s.difficulty)) err(file, `${where}.difficulty "${s.difficulty}" must be one of ${[...KNOWN_STRATEGY_DIFFICULTY].join(", ")}`);
  if (!KNOWN_STRATEGY_EXECUTION.has(s.execution_type)) err(file, `${where}.execution_type "${s.execution_type}" is not a known value`);
  if (!s.evidence || !KNOWN_STRATEGY_EVIDENCE.has(s.evidence.rating))
    err(file, `${where}.evidence.rating must be one of ${[...KNOWN_STRATEGY_EVIDENCE].join(", ")}`);
  if (!s.evidence?.summary) warn(file, `${where}.evidence.summary is empty - say what the independent research actually found`);
  if (!s.public_teaser) err(file, `${where}.public_teaser is missing`);
  if (!s.core_concept) warn(file, `${where}.core_concept is empty`);
  if (!s.plain_definition) warn(file, `${where}.plain_definition is empty - the page falls back to core_concept`);
  if (!s.win_rate_note) warn(file, `${where}.win_rate_note is empty`);
  if (!Array.isArray(s.markets) || s.markets.length === 0) warn(file, `${where}.markets is empty - won't show up under any market filter`);
  (s.markets ?? []).forEach((m) => {
    if (!KNOWN_STRATEGY_MARKETS.has(m)) err(file, `${where}.markets has an unknown market "${m}"`);
  });
  if (!Array.isArray(s.sources) || s.sources.length === 0) warn(file, `${where}.sources is empty - every strategy should cite where its evidence rating comes from`);
  if (s.image) {
    if (s.image.kind !== "synthetic" && s.image.kind !== "diagram") err(file, `${where}.image.kind must be "synthetic" or "diagram"`);
    if (!s.image.src?.startsWith("/")) err(file, `${where}.image.src should be a path under /public`);
    else if (!existsSync(path.join(ROOT, "public", s.image.src))) err(file, `${where}.image file not found: public${s.image.src}`);
    if (!s.image.caption) warn(file, `${where}.image.caption is empty`);
  }
  (s.step_by_step ?? []).forEach((step, j) => {
    if (!step.title) err(file, `${where}.step_by_step[${j}] has no title`);
    if (!step.detail) err(file, `${where}.step_by_step[${j}] has no detail`);
  });
  (s.videos ?? []).forEach((v, j) => {
    if (!v.title) err(file, `${where}.videos[${j}] has no title`);
    checkLink(file, `${where}.videos[${j}].url`, v.url);
    if (v.url && !/^https:\/\/(www\.)?youtube\.com\/|^https:\/\/youtu\.be\//.test(v.url))
      warn(file, `${where}.videos[${j}].url doesn't look like a YouTube link - double check it's the right URL`);
  });
}

function checkSignalGroup(file, data) {
  const g = data?.group;
  if (!g) return err(file, `missing top-level "group"`);
  if (!/^[a-z0-9-]+$/.test(g.slug ?? ""))
    err(file, `group.slug must be lowercase letters, numbers and dashes (got "${g.slug}")`);
  const expected = file.replace(/^signal-groups-data-/i, "").replace(/\.json$/i, "");
  if (g.slug && g.slug !== expected) err(file, `group.slug "${g.slug}" should match the file name (${expected})`);
  if (!g.name) err(file, `group.name is missing`);
  if (!g.description) err(file, `group.description is empty - add a short description in our own words`);
  if (!Array.isArray(g.markets) || g.markets.length === 0)
    err(file, `group.markets must list at least one market`);
  else {
    for (const market of g.markets) {
      if (!KNOWN_SIGNAL_MARKETS.has(market))
        err(file, `group.markets has "${market}" - must be one of ${[...KNOWN_SIGNAL_MARKETS].join(", ")}`);
    }
  }
  if (!Array.isArray(g.styles))
    err(file, `group.styles must be a list (use [] when the group did not state a style)`);
  else {
    for (const style of g.styles) {
      if (!KNOWN_SIGNAL_STYLES.has(style))
        err(file, `group.styles has "${style}" - must be one of ${[...KNOWN_SIGNAL_STYLES].join(", ")}`);
    }
  }
  if (!KNOWN_SIGNAL_PRICES.has(g.price))
    err(file, `group.price "${g.price}" must be one of ${[...KNOWN_SIGNAL_PRICES].join(", ")}`);
  if (!g.price_label || typeof g.price_label !== "string")
    err(file, `group.price_label is missing - short words for the price, such as "Free"`);
  if (g.member_count != null && typeof g.member_count !== "string")
    err(file, `group.member_count must be text or null`);
  if (g.member_count) {
    if (typeof g.member_count_as_of !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(g.member_count_as_of))
      err(file, `group.member_count_as_of must be YYYY-MM-DD when a member count is set`);
  } else if (g.member_count_as_of != null) {
    err(file, `group.member_count_as_of should be null when there is no member count`);
  }
  if (g.signals_per_day != null && typeof g.signals_per_day !== "string")
    err(file, `group.signals_per_day must be text or null`);
  if (!g.language || typeof g.language !== "string") err(file, `group.language is missing`);
  if (!Array.isArray(g.extras)) err(file, `group.extras must be a list (use [] when there are none)`);
  else {
    for (const extra of g.extras) {
      if (!KNOWN_SIGNAL_EXTRAS.has(extra))
        err(file, `group.extras has "${extra}" - must be one of ${[...KNOWN_SIGNAL_EXTRAS].join(", ")}`);
    }
  }
  if (!g.telegram_url) err(file, `group.telegram_url is missing - Join needs the group's Telegram link`);
  else checkLink(file, "group.telegram_url", g.telegram_url);
  if (!Number.isInteger(g.rank) || g.rank < 1) err(file, `group.rank must be a whole number from 1 up`);
  if (g.recommended != null && typeof g.recommended !== "boolean")
    err(file, `group.recommended must be true, false, or left out`);
  if (g.deposit_bonus_note != null && typeof g.deposit_bonus_note !== "string")
    err(file, `group.deposit_bonus_note must be text or left out`);
  if (g.logo) {
    if (typeof g.logo !== "string" || !g.logo.startsWith("/signal-groups/"))
      err(file, `group.logo must be a path under /signal-groups/`);
    else if (!existsSync(path.join(ROOT, "public", g.logo)))
      warn(file, `group.logo "${g.logo}" is not in public/`);
  }
  for (const key of ["partner_broker", "trades_with_partner", "partner_brokers", "broker_promoted", "always_free"]) {
    if (key in g) err(file, `group.${key} is not a signal-group field`);
  }
}

function checkMemeCommunity(file, data) {
  const g = data?.group;
  const notes = data?._notes;
  if (!g) return err(file, `missing top-level "group"`);
  if (!/^[a-z0-9-]+$/.test(g.slug ?? ""))
    err(file, `group.slug must be lowercase letters, numbers and dashes (got "${g.slug}")`);
  const expected = file.replace(/^memecoin-communities-data-/i, "").replace(/\.json$/i, "");
  if (g.slug && g.slug !== expected) err(file, `group.slug "${g.slug}" should match the file name (${expected})`);
  if (!g.name) err(file, `group.name is missing`);
  if (!g.description || typeof g.description !== "string")
    err(file, `group.description is empty - add 1 to 3 sentences in our own words`);
  else if (g.description.length > 600)
    err(file, `group.description is too long - keep it to a few sentences`);
  if (!KNOWN_MEME_PLATFORMS.has(g.platform))
    err(file, `group.platform "${g.platform}" must be telegram or reddit`);
  if (!KNOWN_MEME_KINDS.has(g.kind))
    err(file, `group.kind "${g.kind}" must be one of ${[...KNOWN_MEME_KINDS].join(", ")}`);
  if (!Array.isArray(g.chains)) err(file, `group.chains must be a list (use [] when the page did not name a chain)`);
  else {
    for (const chain of g.chains) {
      if (!KNOWN_MEME_CHAINS.has(chain))
        err(file, `group.chains has "${chain}" - must be one of ${[...KNOWN_MEME_CHAINS].join(", ")}`);
    }
  }
  if (!Array.isArray(g.coins)) err(file, `group.coins must be a list (use [] when no ticker was shown)`);
  else {
    for (const coin of g.coins) {
      if (typeof coin !== "string" || !coin.trim()) err(file, `group.coins has an empty ticker`);
    }
  }
  if (!KNOWN_MEME_PRICES.has(g.price))
    err(file, `group.price "${g.price}" must be one of ${[...KNOWN_MEME_PRICES].join(", ")}`);
  if (!g.price_label || typeof g.price_label !== "string") err(file, `group.price_label is missing`);
  if (g.member_count != null && typeof g.member_count !== "string")
    err(file, `group.member_count must be text or null`);
  if (g.member_count) {
    if (typeof g.member_count_as_of !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(g.member_count_as_of))
      err(file, `group.member_count_as_of must be YYYY-MM-DD when a member count is set`);
  } else if (g.member_count_as_of != null) {
    err(file, `group.member_count_as_of should be null when there is no member count`);
  }
  if (g.language != null && (typeof g.language !== "string" || !g.language.trim()))
    err(file, `group.language must be text or null`);
  if (g.posts_per_day != null && typeof g.posts_per_day !== "string")
    err(file, `group.posts_per_day must be text or null`);
  if (!Array.isArray(g.red_flags)) err(file, `group.red_flags must be a list (use [] when there are none)`);
  else {
    const seen = new Set();
    for (const flag of g.red_flags) {
      if (!KNOWN_MEME_FLAGS.has(flag))
        err(file, `group.red_flags has "${flag}" - must be one of ${[...KNOWN_MEME_FLAGS].join(", ")}`);
      if (seen.has(flag)) err(file, `group.red_flags lists "${flag}" more than once`);
      seen.add(flag);
    }
  }
  if (!g.url) err(file, `group.url is missing - Join needs the community's public link`);
  else {
    checkLink(file, "group.url", g.url);
    checkMemeUrl(file, g.platform, g.url);
  }
  if (!Number.isInteger(g.rank) || g.rank < 1) err(file, `group.rank must be a whole number from 1 up`);
  if (g.logo != null) {
    if (typeof g.logo !== "string" || !g.logo.startsWith("/crypto/communities/"))
      err(file, `group.logo must be null or a path under /crypto/communities/`);
    else if (!existsSync(path.join(ROOT, "public", g.logo)))
      warn(file, `group.logo "${g.logo}" is not in public/`);
  }
  for (const key of ["affiliate_link", "sponsored", "partner", "telegram_url"]) {
    if (key in g) err(file, `group.${key} is not a meme-community field, and these listings have no affiliate link`);
  }
  if (!notes || typeof notes !== "object") return err(file, `missing "_notes"`);
  if (typeof notes.last_verified !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(notes.last_verified))
    err(file, `"_notes.last_verified" must be YYYY-MM-DD`);
  if (!Array.isArray(notes.source_urls) || notes.source_urls.length === 0)
    err(file, `"_notes.source_urls" must list the pages that were read`);
  else {
    notes.source_urls.forEach((url, i) => checkLink(file, `_notes.source_urls[${i}]`, url));
  }
  if (typeof notes.title_seen !== "string" || !notes.title_seen.trim())
    err(file, `"_notes.title_seen" must be the title on the platform`);
  if (typeof notes.last_public_post_utc !== "string" || Number.isNaN(Date.parse(notes.last_public_post_utc)))
    err(file, `"_notes.last_public_post_utc" must be an ISO date-time`);
  else if (/^\d{4}-\d{2}-\d{2}$/.test(notes.last_verified ?? "")) {
    const postDay = notes.last_public_post_utc.slice(0, 10);
    const verified = new Date(`${notes.last_verified}T00:00:00Z`);
    const oldest = new Date(verified.getTime() - 30 * 86_400_000).toISOString().slice(0, 10);
    if (postDay > notes.last_verified)
      err(file, `last public post ${postDay} is after last_verified ${notes.last_verified}`);
    else if (postDay < oldest)
      err(file, `last public post ${postDay} is more than 30 days before last_verified ${notes.last_verified}`);
  }
  const exact = notes.member_count_exact;
  if (exact != null && (!Number.isInteger(exact) || exact < 0))
    err(file, `"_notes.member_count_exact" must be a whole number or null`);
  if (!g.member_count) {
    if (exact != null) err(file, `"_notes.member_count_exact" should be null when there is no member count`);
    if (notes.member_count_type != null)
      err(file, `"_notes.member_count_type" should be null when there is no member count`);
  } else {
    if (!KNOWN_MEME_COUNT_TYPES.has(notes.member_count_type))
      err(file, `"_notes.member_count_type" must be members, subscribers or "weekly visitors"`);
    if (!notes.member_count_source) err(file, `"_notes.member_count_source" is missing`);
    else checkLink(file, "_notes.member_count_source", notes.member_count_source);
    const abbreviated = /\d(?:\.\d+)?\s*[KMB]\b/i.test(g.member_count);
    if (abbreviated && exact != null)
      err(file, `"_notes.member_count_exact" must be null when the platform only showed an abbreviation such as 144K`);
    if (!abbreviated && exact == null)
      err(file, `"_notes.member_count_exact" is required when the platform showed a full number`);
  }
}

function checkMemeUrl(file, platform, url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return;
  }
  if (platform === "telegram") {
    if (!["t.me", "www.t.me", "telegram.me"].includes(parsed.hostname))
      err(file, `group.url for a Telegram community must be on t.me (got "${url}")`);
    if (parsed.pathname.includes("+") || parsed.pathname.includes("joinchat"))
      err(file, `group.url looks like a private invite link: "${url}"`);
    if (!/^\/(?:s\/)?[A-Za-z0-9_]{3,}\/?$/.test(parsed.pathname))
      err(file, `group.url is not a public Telegram username link: "${url}"`);
  }
  if (platform === "reddit") {
    if (!["www.reddit.com", "reddit.com"].includes(parsed.hostname))
      err(file, `group.url for a Reddit community must be on www.reddit.com (got "${url}")`);
    if (!/^\/r\/[A-Za-z0-9_]+\/?$/.test(parsed.pathname))
      err(file, `group.url is not a subreddit link: "${url}"`);
  }
}

function checkStrategies(file, data) {
  const list = data?.strategies;
  if (!Array.isArray(list) || list.length === 0) return err(file, `missing or empty top-level "strategies" array`);
  const slugs = new Set();
  const refIds = new Set();
  list.forEach((s, i) => {
    checkStrategyEntry(file, s, i);
    scanWording(file, s, [`strategies[${i}]`]);
    if (s.slug) {
      if (slugs.has(s.slug)) err(file, `strategies[${i}].slug "${s.slug}" is used more than once`);
      slugs.add(s.slug);
    }
    if (s.ref_id) {
      if (refIds.has(s.ref_id)) err(file, `strategies[${i}].ref_id "${s.ref_id}" is used more than once`);
      refIds.add(s.ref_id);
    }
  });
}

function checkSignalFilterRules() {
  const freeScalp = {
    markets: ["gold"],
    styles: ["scalping"],
    price: "free",
    extras: ["education"],
    language: "English",
  };
  const paidSwing = {
    markets: ["indices"],
    styles: ["swing"],
    price: "paid",
    extras: ["education", "copy-trading"],
    language: "Arabic",
  };
  const dayOnly = {
    markets: ["crypto"],
    styles: ["day-trading"],
    price: "free-and-vip",
    extras: [],
    language: "English",
  };
  const none = { market: "all", styles: [], prices: [], extras: [], languages: [] };
  const assert = (condition, message) => {
    if (!condition) err("signal-filter-rules", message);
  };

  assert(signalGroupMatchesFilters(freeScalp, none), "nothing ticked should match every group");
  assert(
    signalGroupMatchesFilters(freeScalp, { ...none, styles: ["scalping", "swing"] }),
    "Scalping OR Swing should include a scalping group",
  );
  assert(
    signalGroupMatchesFilters(paidSwing, { ...none, styles: ["scalping", "swing"] }),
    "Scalping OR Swing should include a swing group",
  );
  assert(
    !signalGroupMatchesFilters(dayOnly, { ...none, styles: ["scalping", "swing"] }),
    "Scalping OR Swing should exclude a day-trading-only group",
  );
  assert(
    signalGroupMatchesFilters(freeScalp, { ...none, styles: ["scalping", "swing"], prices: ["free"] }),
    "(Scalping OR Swing) AND Free should include a free scalping group",
  );
  assert(
    !signalGroupMatchesFilters(paidSwing, { ...none, styles: ["scalping", "swing"], prices: ["free"] }),
    "(Scalping OR Swing) AND Free should exclude a paid swing group",
  );
  assert(
    signalGroupMatchesFilters(paidSwing, { ...none, extras: ["education", "copy-trading"] }),
    "every ticked extra should match a group that has them all",
  );
  assert(
    !signalGroupMatchesFilters(freeScalp, { ...none, extras: ["education", "copy-trading"] }),
    "a group missing one ticked extra should be excluded",
  );
  assert(
    signalGroupMatchesFilters(freeScalp, { ...none, languages: ["English", "Arabic"] }),
    "English OR Arabic should include an English group",
  );
  assert(
    !signalGroupMatchesFilters(freeScalp, { ...none, languages: ["Arabic"] }),
    "Arabic alone should exclude an English group",
  );

  const parsed = signalFiltersFromSearch("style=scalping,swing&price=free&extras=education,prop-firm&language=any");
  assert(parsed.styles.join(",") === "scalping,swing", "a style query can list more than one style");
  assert(parsed.prices.join(",") === "free", "a price query can list prices");
  assert(parsed.extras.join(",") === "education,prop-firm", "an extras query lists every ticked extra");
  assert(parsed.languages.length === 0, "language=any means no language filter");
  const legacy = signalFiltersFromSearch("style=scalping&price=any");
  assert(legacy.styles.join(",") === "scalping", "an older single style value still counts as one tick");
  assert(legacy.prices.length === 0, "price=any means no price filter");
  const oldPaid = signalFiltersFromSearch("market=gold&price=paid");
  assert(oldPaid.market === "gold" && oldPaid.prices.length === 0, "price=paid means Any price");
  const mixedPaid = signalFiltersFromSearch("price=free,paid");
  assert(mixedPaid.prices.join(",") === "free", "paid is dropped from an older price list");
}

function checkMemeFilterRules() {
  const discussion = {
    platform: "reddit",
    kind: "discussion",
    chains: ["solana"],
    price: "free",
    language: "English",
    redFlags: [],
  };
  const calls = {
    platform: "telegram",
    kind: "calls",
    chains: ["ethereum", "base"],
    price: "free-and-vip",
    language: "Persian",
    redFlags: ["pump-language"],
  };
  const none = { platforms: [], kinds: [], chains: [], prices: [], languages: [], hideRedFlags: false };
  const assert = (condition, message) => {
    if (!condition) err("meme-community-filter-rules", message);
  };
  assert(memeCommunityMatchesFilters(discussion, none), "nothing ticked should match every community");
  assert(
    memeCommunityMatchesFilters(discussion, { ...none, platforms: ["reddit", "telegram"] }),
    "Reddit OR Telegram should include a Reddit community",
  );
  assert(
    !memeCommunityMatchesFilters(calls, { ...none, platforms: ["reddit"] }),
    "Reddit alone should exclude a Telegram community",
  );
  assert(
    memeCommunityMatchesFilters(discussion, { ...none, kinds: ["discussion", "calls"], chains: ["solana"] }),
    "(Discussion OR Calls) AND Solana should include a Solana discussion",
  );
  assert(
    !memeCommunityMatchesFilters(calls, { ...none, kinds: ["discussion", "calls"], chains: ["solana"] }),
    "(Discussion OR Calls) AND Solana should exclude an Ethereum calls channel",
  );
  assert(
    memeCommunityMatchesFilters(calls, { ...none, chains: ["base"] }),
    "a chain tick matches a community that lists that chain among others",
  );
  assert(
    !memeCommunityMatchesFilters(discussion, { ...none, languages: ["Persian"] }),
    "Persian alone should exclude an English community",
  );
  assert(
    !memeCommunityMatchesFilters(calls, { ...none, hideRedFlags: true }),
    "hiding red flags should exclude a flagged community",
  );
  assert(
    memeCommunityMatchesFilters(discussion, { ...none, hideRedFlags: true }),
    "hiding red flags should keep a community with none",
  );
  const parsed = memeCommunityFiltersFromSearch(
    "platform=reddit,telegram&kind=calls&chain=solana,base&price=free&language=any&flags=hide&sort=members&page=2",
  );
  assert(parsed.platforms.join(",") === "telegram,reddit", "platform ticks keep the directory order");
  assert(parsed.kinds.join(",") === "calls", "a kind query lists the ticked kind");
  assert(parsed.chains.join(",") === "solana,base", "a chain query can list more than one chain");
  assert(parsed.prices.join(",") === "free", "a price query lists prices");
  assert(parsed.languages.length === 0, "language=any means no language filter");
  assert(parsed.hideRedFlags === true, "flags=hide turns the red-flag filter on");
  assert(parsed.sort === "members", "sort=members is kept for the shared link");
  assert(parsed.page === 2, "page is kept for the shared link");
  const dropped = memeCommunityFiltersFromSearch("platform=discord&kind=calls&sort=score");
  assert(dropped.platforms.length === 0, "an unknown platform is ignored");
  assert(dropped.sort === "name", "an unknown sort falls back to name");
}

function checkAll() {
  checkSignalFilterRules();
  checkMemeFilterRules();
  const files = readdirSync(ROOT)
    .filter(
      (f) =>
        PROP_PATTERN.test(f) ||
        COURSE_PATTERN.test(f) ||
        PROVIDER_PATTERN.test(f) ||
        BROKER_PATTERN.test(f) ||
        TOOL_PATTERN.test(f) ||
        SIGNAL_PATTERN.test(f) ||
        MEME_PATTERN.test(f) ||
        f === STRATEGY_FILE,
    )
    .sort();
  const ids = new Map();
  for (const file of files) {
    let data;
    try {
      data = JSON.parse(readFileSync(path.join(ROOT, file), "utf-8"));
    } catch (e) {
      err(file, `is not valid JSON - ${e.message}`);
      continue;
    }
    if (file === STRATEGY_FILE) {
      checkStrategies(file, data);
      checkVerified(file, data._notes);
      continue;
    }
    const isProp = PROP_PATTERN.test(file);
    const isProvider = PROVIDER_PATTERN.test(file);
    const isBroker = BROKER_PATTERN.test(file);
    const isTool = TOOL_PATTERN.test(file);
    const isSignal = SIGNAL_PATTERN.test(file);
    const isMeme = MEME_PATTERN.test(file);
    const kind = isProp
      ? "firm"
      : isProvider
        ? "provider"
        : isBroker
          ? "broker"
          : isTool
            ? "tool"
            : isSignal
              ? "signal-group"
              : isMeme
                ? "community"
                : "course";
    const entity = isProp
      ? data.firm
      : isProvider
        ? data.provider
        : isBroker
          ? data.broker
          : isTool
            ? data.tool
            : isSignal || isMeme
              ? data.group
              : data.course;
    if (isProp) checkPropFirm(file, data);
    else if (isProvider) checkProvider(file, data);
    else if (isBroker) checkBroker(file, data);
    else if (isTool) checkTool(file, data);
    else if (isSignal) checkSignalGroup(file, data);
    else if (isMeme) checkMemeCommunity(file, data);
    else checkCourse(file, data);
    checkVerified(file, data._notes);
    scanWording(file, entity);
    const id = `${kind}:${isTool || isSignal || isMeme ? entity?.slug : entity?.id}`;
    if (ids.has(id)) err(file, `uses the same id as ${ids.get(id)}`);
    ids.set(id, file);
  }
  return files.length;
}

// ---- Page and component wording ----------------------------------------
// The data scan above only sees the JSON listing files. Text typed straight
// into pages and components (FAQs, Learn topics, strategy write-ups, quizzes,
// page descriptions) is checked here, so banned wording can't slip in through
// the code either.
//
// Only real text is read (strings and JSX text), never variable names.
// - A hit with a caution word on the same line ("no", "never", "beware"...)
//   is usually us warning beginners: WARNING, for a human to read.
// - Any other hit: ERROR.
// Once a person has checked a line and it's fine, add a comment containing
// `wording-ok` on that line or the line above and it won't be reported again.

async function loadTypeScript() {
  try {
    return (await import("typescript")).default;
  } catch {
    warn("pages", "TypeScript isn't installed, so text inside pages wasn't checked - run npm install");
    return null;
  }
}

function listSourceFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listSourceFiles(full));
    else if (SOURCE_EXT.test(entry.name)) out.push(full);
  }
  return out;
}

function scanSourceFile(ts, full) {
  const rel = path.relative(ROOT, full).split(path.sep).join("/");
  const text = readFileSync(full, "utf-8");
  // Fast skip: most files contain none of the words at all.
  if (![...PAGE_BANNED, ...PAGE_REVIEW].some(([re]) => re.test(text))) return;
  const lines = text.split(/\r?\n/);
  const reviewed = (n) => /wording-ok/.test(lines[n] ?? "") || /wording-ok/.test(lines[n - 1] ?? "");
  const kind = /\.tsx$/i.test(full)
    ? ts.ScriptKind.TSX
    : /\.jsx$/i.test(full)
      ? ts.ScriptKind.JSX
      : /\.m?js$/i.test(full)
        ? ts.ScriptKind.JS
        : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(full, text, ts.ScriptTarget.Latest, true, kind);

  const check = (node, value) => {
    const n = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line;
    if (reviewed(n)) return;
    const where = `${rel}:${n + 1}`;
    const snippet = value.replace(/\s+/g, " ").trim().slice(0, 140);
    for (const [re, why] of PAGE_BANNED) {
      if (!re.test(value)) continue;
      // Look for a caution word on the line (JSX often splits one sentence
      // into several pieces), ignoring the flagged words themselves.
      const context = `${lines[n] ?? ""} ${value}`.replace(new RegExp(re.source, "gi"), " ");
      if (CAUTION_WORDS.test(context)) warn(where, `${why} - looks like a warning to readers, check it reads that way: "${snippet}"`);
      else err(where, `${why}: "${snippet}"`);
      break; // one report per piece of text is enough
    }
    for (const [re, why] of PAGE_REVIEW) {
      if (re.test(value)) warn(where, `${why}: "${snippet}"`);
    }
  };

  const visit = (node) => {
    const p = node.parent;
    const inImport = p && (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isExternalModuleReference(p));
    if (!inImport) {
      if (
        ts.isStringLiteral(node) ||
        ts.isNoSubstitutionTemplateLiteral(node) ||
        ts.isTemplateHead(node) ||
        ts.isTemplateMiddle(node) ||
        ts.isTemplateTail(node) ||
        ts.isJsxText(node)
      )
        check(node, node.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
}

// Checks every page/component file, or just `onlyFile` when given.
async function scanPageWording(onlyFile) {
  const base = path.join(ROOT, SOURCE_DIR);
  if (!existsSync(base)) return 0;
  const ts = await loadTypeScript();
  if (!ts) return 0;
  const files = onlyFile ? [onlyFile] : listSourceFiles(base);
  for (const full of files) scanSourceFile(ts, full);
  return files.length;
}

function report(count, pageCount = 0) {
  const out = [];
  if (errors.length) out.push(`ERRORS (must fix):\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  if (warnings.length) out.push(`WARNINGS (review):\n${warnings.map((w) => `  - ${w}`).join("\n")}`);
  out.push(
    `Checked ${count} data file(s) and ${pageCount} page/component file(s): ${errors.length} error(s), ${warnings.length} warning(s).`,
  );
  return out.join("\n\n");
}

async function main() {
  if (process.argv.includes("--hook")) {
    let raw = "";
    for await (const chunk of process.stdin) raw += chunk;
    let filePath = "";
    try {
      filePath = JSON.parse(raw)?.tool_input?.file_path ?? "";
    } catch {
      process.exit(0);
    }
    const name = path.basename(filePath);
    // A page or component was edited: check just that file's wording.
    const relEdited = path.relative(path.join(ROOT, SOURCE_DIR), path.resolve(filePath));
    const isSource = relEdited && !relEdited.startsWith("..") && !path.isAbsolute(relEdited) && SOURCE_EXT.test(name);
    if (isSource && existsSync(filePath)) {
      await scanPageWording(path.resolve(filePath));
      if (errors.length) {
        console.error(
          `Wording check failed after editing ${name}. Fix these (or, if a person has checked the line and it's fine, add a "wording-ok" comment):\n\n${errors.map((e) => `  - ${e}`).join("\n")}`,
        );
        process.exit(2);
      }
      process.exit(0);
    }
    if (
      !PROP_PATTERN.test(name) &&
      !COURSE_PATTERN.test(name) &&
      !PROVIDER_PATTERN.test(name) &&
      !BROKER_PATTERN.test(name) &&
      !TOOL_PATTERN.test(name) &&
      !SIGNAL_PATTERN.test(name) &&
      !MEME_PATTERN.test(name) &&
      name !== STRATEGY_FILE
    )
      process.exit(0);
    const count = checkAll();
    // Only interrupt Claude for real errors; warnings show up in npm run check.
    if (errors.length) {
      console.error(`Data check failed after editing ${name}. Fix these before continuing:\n\n${report(count)}`);
      process.exit(2);
    }
    process.exit(0);
  }

  const count = checkAll();
  const pageCount = await scanPageWording();
  console.log(report(count, pageCount));
  process.exit(errors.length ? 1 : 0);
}

main();
