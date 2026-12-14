import Link from "next/link";

const TABS = [
  { href: "/crypto", id: "mainstream", label: "Mainstream" },
  { href: "/crypto/memes", id: "memes", label: "Meme coins" },
  { href: "/crypto/communities", id: "communities", label: "Communities" },
] as const;

export default function CryptoTabs({ active }: { active: "mainstream" | "memes" | "communities" }) {
  return (
    <nav aria-label="Crypto topics" className="mt-8 border-b border-border">
      <ul className="nav-scroll -mb-px flex gap-6 overflow-x-auto">
        {TABS.map((tab) => {
          const selected = tab.id === active;
          return (
            <li key={tab.href} className="shrink-0">
              <Link
                href={tab.href}
                aria-current={selected ? "page" : undefined}
                className={`inline-flex min-h-11 items-center border-b-2 px-1 text-[15px] tracking-tight ${
                  selected
                    ? "border-accent font-medium text-foreground"
                    : "border-transparent text-muted hover:text-foreground"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
