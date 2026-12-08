import type { Metadata } from "next";
import CryptoExplainer from "@/components/CryptoExplainer";
import CryptoMarket from "@/components/CryptoMarket";
import CryptoTabs from "@/components/CryptoTabs";
import PageIntro from "@/components/PageIntro";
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
      <PageIntro
        eyebrow="Markets"
        title={section.title}
        size="lg"
        lede="What cryptocurrency is, in short pieces you can open, then six major coins with the public price. Not a recommendation."
      />
      <CryptoTabs active="mainstream" />
      <CryptoExplainer />
      <CryptoMarket view="mainstream" />
    </>
  );
}
