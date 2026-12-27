import Blocks from "@/components/blocks/Blocks";
import { MAINSTREAM, MEMES } from "@/lib/crypto-coins";
import { memeCommunities } from "@/lib/memecoin-communities";

// The groups come first: they are the main point of the Crypto section.
export default function CryptoTabs({ active }: { active: "mainstream" | "memes" | "communities" }) {
  return (
    <Blocks
      label="Crypto topics"
      cols={3}
      className="mt-2"
      items={[
        {
          key: "communities",
          href: "/crypto/communities",
          big: memeCommunities.length,
          label: "Meme coin and crypto groups",
          note: "On Reddit and Telegram",
          tone: "gold",
          active: active === "communities",
        },
        { key: "memes", href: "/crypto/memes", big: MEMES.length, label: "Meme coins", tone: "ochre", active: active === "memes" },
        { key: "mainstream", href: "/crypto", big: MAINSTREAM.length, label: "Major coins", tone: "ivory", active: active === "mainstream" },
      ]}
    />
  );
}
