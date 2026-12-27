import type { Metadata } from "next";
import CryptoMarket from "@/components/CryptoMarket";
import CryptoSectionLinks from "@/components/CryptoSectionLinks";
import CryptoTabs from "@/components/CryptoTabs";
import MemeSafetyToolkit from "@/components/MemeSafetyToolkit";
import SectionTop from "@/components/blocks/SectionTop";
import { memeCommunities } from "@/lib/memecoin-communities";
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
      <SectionTop title={section.title} facts={[`${memeCommunities.length} groups`, "Not a recommendation"]} />
      <CryptoTabs active="memes" />
      <CryptoSectionLinks />
      <CryptoMarket view="memes" />
      <MemeSafetyToolkit />
    </>
  );
}
