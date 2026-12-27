import Blocks from "@/components/blocks/Blocks";
import type { Tone } from "@/components/blocks/tones";

// The tools built around the prop-firm data, as five colour blocks.
const TOOLS: { href: string; label: string; note: string; tone: Tone }[] = [
  { href: "/funded-accounts/find-my-firm", label: "Find my firm", note: "A few questions", tone: "ivory" },
  { href: "/funded-accounts/compare", label: "Compare plans", note: "Side by side", tone: "gold" },
  { href: "/deals", label: "Promo codes", note: "With the date we checked", tone: "umber" },
  { href: "/funded-accounts/cost-calculator", label: "Cost calculator", note: "Fees and resets", tone: "sand" },
  { href: "/funded-accounts/drawdown-explained", label: "Drawdown explained", note: "On a made-up account", tone: "ochre" },
];

export default function PropFirmToolbar({ current }: { current?: string }) {
  return (
    <Blocks
      label="Prop firm tools"
      cols={5}
      items={TOOLS.map((tool) => ({ key: tool.href, ...tool, active: current === tool.href }))}
    />
  );
}
