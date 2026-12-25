import Link from "next/link";

// The pages built around the prop-firm data, as a plain row of links under the
// page heading. They wrap on a phone so none of them is hidden off-screen.
const TOOLS: { href: string; label: string }[] = [
  { href: "/funded-accounts/find-my-firm", label: "Find my firm" },
  { href: "/funded-accounts/compare", label: "Compare plans" },
  { href: "/deals", label: "Promo codes" },
  { href: "/funded-accounts/cost-calculator", label: "Cost calculator" },
  { href: "/funded-accounts/drawdown-explained", label: "Drawdown explained" },
];

export default function PropFirmToolbar({ current }: { current?: string }) {
  return (
    <nav aria-label="Prop firm tools">
      <ul className="flex flex-wrap gap-x-5 text-sm">
        {TOOLS.map(({ href, label }) => {
          const active = current === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center underline-offset-4 ${
                  active ? "font-semibold text-accent" : "text-foreground underline decoration-border-strong hover:text-accent"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
