import type { Metadata } from "next";
import CryptoMarket from "@/components/CryptoMarket";
import CryptoTabs from "@/components/CryptoTabs";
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
      <CryptoMarket view="memes" />
    </>
  );
}
