// The one public address of the site. Every page tells Google that its real
// address is here (so the old .vercel.app address and links with extra
// ?settings don't count as copies), and the sitemap and robots.txt use it.
// The bare domain (no www) redirects here.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === "production" ? "https://www.tolatrade.com" : "http://localhost:3000");
