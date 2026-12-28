import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

// Tells search engines they may read the whole site and where the page list is.
// Private pages (sign-in, My Hub) carry their own "don't list me" tag, which
// only works if they are not blocked here.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
