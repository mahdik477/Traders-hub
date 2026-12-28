import Blocks from "@/components/blocks/Blocks";

// The tools built around the prop-firm data, one name each.
const TOOLS: { href: string; label: string; note: string }[] = [
  { href: "/funded-accounts/find-my-firm", label: "Find my firm", note: "A few questions" },
  { href: "/funded-accounts/compare", label: "Compare plans", note: "Side by side" },
  { href: "/deals", label: "Promo codes", note: "With the date we checked" },
  { href: "/funded-accounts/cost-calculator", label: "Cost calculator", note: "Fees and resets" },
  { href: "/funded-accounts/drawdown-explained", label: "Drawdown explained", note: "On a made-up account" },
];

export default function PropFirmToolbar({
  current,
  withQuiz = true,
}: {
  current?: string;
  /** Off on the Prop Firms page, where the quiz has its own card. */
  withQuiz?: boolean;
}) {
  const tools = withQuiz ? TOOLS : TOOLS.filter((tool) => tool.href !== "/funded-accounts/find-my-firm");
  return (
    <Blocks
      label="Prop firm tools"
      cols={tools.length}
      items={tools.map((tool) => ({ key: tool.href, ...tool, active: current === tool.href }))}
    />
  );
}
