import Blocks from "@/components/blocks/Blocks";

// The tools built around the prop-firm data, one name each.
const TOOLS: { href: string; label: string; note: string }[] = [
  { href: "/funded-accounts/find-my-firm", label: "Find my firm", note: "A few questions" },
  { href: "/funded-accounts/compare", label: "Compare plans", note: "Side by side" },
  { href: "/deals", label: "Promo codes", note: "With the date we checked" },
  { href: "/funded-accounts/cost-calculator", label: "Cost calculator", note: "Fees and resets" },
  { href: "/funded-accounts/drawdown-explained", label: "Drawdown explained", note: "On a made-up account" },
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
