import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";
import { sections } from "@/lib/sections";
import { LEARN_TOPICS } from "@/lib/learn-topics";
import { strategies } from "@/lib/strategies";
import { propFirms } from "@/lib/propfirms";
import { brokers } from "@/lib/brokers";
import { courses } from "@/lib/courses";
import { providers } from "@/lib/providers";
import { tools } from "@/lib/tools";
import { CURATED_IDS } from "@/lib/crypto-coins";

// The list of pages we ask Google to read, at /sitemap.xml. New listings join
// it by themselves. The single signal-group and meme-community pages are left
// out on purpose: they are short and alike, and a new site does better sending
// Google to its fuller pages first. Google can still reach them by link.
// `lastModified` is only given where a file records a real check date.

const OTHER_PAGES = [
  "/start-here",
  "/glossary",
  "/deals",
  "/funded-accounts/compare",
  "/funded-accounts/find-my-firm",
  "/funded-accounts/cost-calculator",
  "/funded-accounts/drawdown-explained",
  "/brokers/stocks",
  "/brokers/crypto",
  "/brokers/compare",
  "/brokers/find-my-broker",
  "/courses/compare",
  "/crypto/memes",
  "/crypto/communities",
  "/crypto/find-exchange",
  "/disclaimer",
  "/privacy",
  "/pro",
  "/terms",
  "/refunds",
  "/contact",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...sections.filter((s) => s.status === "live").map((s) => `/${s.slug}`),
    ...OTHER_PAGES,
    ...LEARN_TOPICS.map((t) => `/learn/${t.slug}`),
    ...strategies.map((s) => `/strategies/${s.slug}`),
    ...brokers.map((b) => `/brokers/${b.id}`),
    ...courses.map((c) => `/courses/${c.id}`),
    ...providers.flatMap((p) => [`/courses/${p.id}`, ...p.courses.map((c) => `/courses/${p.id}/${c.slug}`)]),
    ...tools.map((t) => `/tools/${t.slug}`),
    ...CURATED_IDS.map((id) => `/crypto/${id}`),
  ];

  return [
    ...paths.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...propFirms.map((f) => ({
      url: `${SITE_URL}/funded-accounts/${f.id}`,
      ...(f.lastVerified ? { lastModified: f.lastVerified } : {}),
    })),
  ];
}
