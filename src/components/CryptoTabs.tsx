import Blocks from "@/components/blocks/Blocks";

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
          label: "Meme coin and crypto groups",
          note: "On Reddit and Telegram",
          active: active === "communities",
        },
        {
          key: "memes",
          href: "/crypto/memes",
          label: "Meme coins",
          note: "What they are and how to trade them",
          active: active === "memes",
        },
        { key: "mainstream", href: "/crypto", label: "Major coins", active: active === "mainstream" },
      ]}
    />
  );
}
