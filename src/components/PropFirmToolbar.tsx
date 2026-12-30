import Link from "next/link";
import Blocks from "@/components/blocks/Blocks";

// The tools built around the prop-firm data, one name each. phoneLabel is the
// shorter name that lets the slim row fit a phone.
const TOOLS: { href: string; label: string; phoneLabel?: string; note: string }[] = [
  { href: "/funded-accounts/find-my-firm", label: "Find my firm", note: "A few questions" },
  { href: "/funded-accounts/compare", label: "Compare plans", phoneLabel: "Compare", note: "Side by side" },
  { href: "/deals", label: "Promo codes", note: "With the date last updated" },
  { href: "/funded-accounts/cost-calculator", label: "Cost calculator", phoneLabel: "Costs", note: "Fees and resets" },
  { href: "/funded-accounts/drawdown-explained", label: "Drawdown explained", phoneLabel: "Drawdown", note: "On a made-up account" },
];

export default function PropFirmToolbar({
  current,
  slim = false,
}: {
  current?: string;
  /** One short row of links, for the Prop Firms page: it keeps the firms near
   *  the top, and leaves out the quiz, which has its own card there. */
  slim?: boolean;
}) {
  if (slim) {
    return (
      <nav aria-label="Prop firm tools" className="nav-scroll -m-1 overflow-x-auto p-1">
        <ul className="flex justify-between gap-4 sm:justify-start sm:gap-6">
          {TOOLS.filter((tool) => tool.href !== "/funded-accounts/find-my-firm").map((tool) => (
            <li key={tool.href}>
              <Link
                href={tool.href}
                className="inline-flex min-h-11 items-center whitespace-nowrap text-sm font-semibold text-foreground hover:text-accent"
              >
                <span className="sm:hidden">{tool.phoneLabel ?? tool.label}</span>
                <span className="hidden sm:inline">{tool.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    );
  }
  return (
    <Blocks
      label="Prop firm tools"
      cols={TOOLS.length}
      items={TOOLS.map(({ href, label, note }) => ({ key: href, href, label, note, active: current === href }))}
    />
  );
}
