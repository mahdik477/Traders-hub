// Visitor and partner-click counting (Vercel Web Analytics).
//
// Partner links carry a `data-partner` attribute. When one is opened we
// report a page view of a made-up address, /partner-click/<partner>. We use
// page views, not Vercel "custom events", because custom events only exist on
// paid Vercel plans. Clicks therefore show up in the dashboard's Pages list.

export const PARTNER_CLICK_PREFIX = "/partner-click/";

/** "Funded Trading Plus" -> "/partner-click/funded-trading-plus" */
export function partnerClickPath(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${PARTNER_CLICK_PREFIX}${slug || "unknown"}`;
}

/** Drops everything after the page address except utm_ campaign labels, so
 *  sign-in codes, saved filters and ad click ids are never sent. */
export function cleanAnalyticsUrl(rawUrl: string): string {
  const url = new URL(rawUrl);
  for (const key of [...url.searchParams.keys()]) {
    if (!key.startsWith("utm_")) url.searchParams.delete(key);
  }
  url.hash = "";
  return url.toString();
}
