import type { Metadata } from "next";
import CryptoMarket from "@/components/CryptoMarket";
import CryptoTabs from "@/components/CryptoTabs";
import MemeHowToTrade from "@/components/MemeHowToTrade";
import MemeSafetyToolkit from "@/components/MemeSafetyToolkit";
import SectionTop from "@/components/blocks/SectionTop";
import { getSection } from "@/lib/sections";

const section = getSection("crypto");

export const metadata: Metadata = {
  title: "Meme coins explained: what they are and the risks",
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
      <nav aria-label="On this page" className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {ON_THIS_PAGE.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="flex min-h-14 items-center justify-center rounded-lg border border-accent px-4 text-lg font-semibold text-foreground hover:bg-accent/10 hover:text-accent"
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
