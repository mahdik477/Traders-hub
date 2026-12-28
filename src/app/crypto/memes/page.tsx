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

const ON_THIS_PAGE = [
  { href: "#how-to-trade", label: "How to trade" },
  { href: "#meme-coins-heading", label: "Coins and prices" },
  { href: "#meme-toolkit-heading", label: "Safety checks" },
];

export default function MemeCoinsPage() {
  return (
    <>
      <SectionTop title={section.title} fact="Not a recommendation" />
      <CryptoTabs active="memes" />
      <CryptoSectionLinks />
      <nav aria-label="On this page" className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
        {ON_THIS_PAGE.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="inline-flex min-h-11 items-center text-sm font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:text-accent"
          >
            {item.label}
          </a>
        ))}
      </nav>
      <CryptoMarket view="memes">
        <MemeHowToTrade />
      </CryptoMarket>
      <MemeSafetyToolkit />
    </>
  );
}
