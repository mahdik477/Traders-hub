import type { Metadata } from "next";
import Link from "next/link";
import CryptoMarket from "@/components/CryptoMarket";
import CryptoSectionLinks from "@/components/CryptoSectionLinks";
import CryptoTabs from "@/components/CryptoTabs";
import MemeSafetyToolkit from "@/components/MemeSafetyToolkit";
import PageIntro from "@/components/PageIntro";
import { getSection } from "@/lib/sections";

const section = getSection("crypto");

export const metadata: Metadata = {
  title: `${section.title} — meme coins`,
  description:
    "What meme coins are, why the price jumps, and the risks, plus a few profiles and public prices. Not a recommendation.",
};

export default function MemeCoinsPage() {
  return (
    <>
      <PageIntro
        eyebrow="Markets"
        title={section.title}
        size="lg"
        lede="Meme coins, in small pieces: what they are, why the price jumps, and the risks. Then a few coins, with public prices. Not a recommendation."
      />
      <CryptoTabs active="memes" />
      <CryptoSectionLinks />
      <section className="mt-8 rounded-lg border border-border bg-surface p-4 sm:p-5">
        <h2 className="text-base font-semibold tracking-tight text-foreground">Meme coin communities</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Public Telegram channels and Reddit communities. A directory only. We do not check what they post.
        </p>
        <Link
          href="/crypto/communities"
          className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:text-accent"
        >
          Browse communities
        </Link>
      </section>
      <CryptoMarket view="memes" />
      <MemeSafetyToolkit />
    </>
  );
}
