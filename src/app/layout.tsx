import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import { ViewTransition } from "react";
import AuthProvider from "@/components/auth/AuthProvider";
import ProProvider from "@/components/pro/ProProvider";
import CurrencyProvider from "@/components/CurrencyProvider";
import BottomNav from "@/components/BottomNav";
import RegisterServiceWorker from "@/components/RegisterServiceWorker";
import ScrollProgress from "@/components/ScrollProgress";
import SiteAnalytics from "@/components/SiteAnalytics";
import SiteTour from "@/components/SiteTour";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { SITE_NAME } from "@/lib/sections";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Headings only (page-title, section-title, figure — see globals.css). Body
// text stays Geist Sans. A distinct display face for headings, rather than
// the same font for everything, is most of what keeps a page from reading
// as an unstyled default.
const spaceGrotesk = Space_Grotesk({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#070708",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Absolute URL base for share images and canonical links. Vercel fills
// VERCEL_PROJECT_PRODUCTION_URL in production; set NEXT_PUBLIC_SITE_URL to
// override (e.g. once a custom domain is live).
function siteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  applicationName: SITE_NAME,
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "black-translucent" },
  title: {
    default: `${SITE_NAME} | Compare trading products`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Discover and compare prop firms, brokers, courses, tools and signal groups. For information only — we do not verify trading performance.",
};

// Dark only. Runs before paint so a saved "light" choice cannot flash a
// light page, then forgets that saved choice.
const themeInitScript = `
  try { localStorage.removeItem('theme'); } catch (e) {}
  document.documentElement.setAttribute('data-theme', 'dark');
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <head>
        {/* Impact reads `value` on this tag. The metadata API would emit `content` instead. */}
        <meta
          name="impact-site-verification"
          {...({
            value: "3f9050cb-b5d8-4655-b9b5-b2472e7da4e8",
          } as React.MetaHTMLAttributes<HTMLMetaElement>)}
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col overflow-x-clip">
        {/* Accounts are optional: with no Supabase variables set, this
            provider stays inert and every sign-in control hides itself. */}
        <AuthProvider>
          <ProProvider>
          <CurrencyProvider>
          <ScrollProgress />
          <SiteHeader />
          {/* Every page sits in the same centred container as the header. */}
          {/* Route changes cross-fade via the browser's View Transitions API
              (React's <ViewTransition>); see "Motion" in DESIGN.md. Browsers
              without it simply swap pages as before. */}
          <main className="container-page flex-1 py-10 sm:py-14">
            <ViewTransition default="page">{children}</ViewTransition>
          </main>
          <SiteFooter />
          <BottomNav />
          <SiteTour />
          <RegisterServiceWorker />
          <SiteAnalytics />
          </CurrencyProvider>
          </ProProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
