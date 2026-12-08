import type { Metadata } from "next";
import CryptoMarket from "@/components/CryptoMarket";
import CryptoTabs from "@/components/CryptoTabs";
import PageIntro from "@/components/PageIntro";
import { getSection } from "@/lib/sections";

const section = getSection("crypto");

export const metadata: Metadata = {
  title: section.title,
  description: section.summary,
};

export default function CryptoPage() {
  return (
    <>
      <PageIntro
        eyebrow="Markets"
        title={section.title}
        size="lg"
        lede="Six major coins, in plain language: what each one is and what people use it for, plus the public price. Not a recommendation."
      />
      <CryptoTabs active="mainstream" />
      <CryptoMarket view="mainstream" />
    </>
  );
}
