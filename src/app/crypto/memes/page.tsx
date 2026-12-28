import type { Metadata } from "next";
import CryptoMarket from "@/components/CryptoMarket";
import CryptoSectionLinks from "@/components/CryptoSectionLinks";
import CryptoTabs from "@/components/CryptoTabs";
import MemeHowToTrade from "@/components/MemeHowToTrade";
import MemeSafetyToolkit from "@/components/MemeSafetyToolkit";
import SectionTop from "@/components/blocks/SectionTop";
import { getSection } from "@/lib/sections";

const section = getSection("crypto");

export const metadata: Metadata = {
  title: `${section.title} — meme coins`,
  description:
    "What meme coins are, how they are traded, the platforms and fees involved, and the risks. Not a recommendation.",
};

export default function MemeCoinsPage() {
  return (
    <>
      <SectionTop title={section.title} fact="Not a recommendation" />
      <CryptoTabs active="memes" />
      <CryptoSectionLinks />
      <CryptoMarket view="memes">
        <MemeHowToTrade />
      </CryptoMarket>
      <MemeSafetyToolkit />
    </>
  );
}
