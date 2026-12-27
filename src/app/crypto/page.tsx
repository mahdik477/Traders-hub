import type { Metadata } from "next";
import CryptoExplainer from "@/components/CryptoExplainer";
import CryptoMarket from "@/components/CryptoMarket";
import CryptoRelated from "@/components/CryptoRelated";
import CryptoSectionLinks from "@/components/CryptoSectionLinks";
import CryptoTabs from "@/components/CryptoTabs";
import SectionTop from "@/components/blocks/SectionTop";
import { memeCommunities } from "@/lib/memecoin-communities";
import { getSection } from "@/lib/sections";

const section = getSection("crypto");

export const metadata: Metadata = {
  title: section.title,
  description:
    "What cryptocurrency is, in short pieces you can open, then six major coins with public prices. Not a recommendation.",
};

export default function CryptoPage() {
  return (
    <>
      <SectionTop title={section.title} facts={[`${memeCommunities.length} groups`, "Not a recommendation"]} />
      <CryptoTabs active="mainstream" />
      <CryptoSectionLinks />
      <CryptoExplainer />
      <CryptoMarket view="mainstream" />
      <CryptoRelated />
    </>
  );
}
